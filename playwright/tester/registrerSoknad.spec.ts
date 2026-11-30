import { byggFeiletRessurs, byggFunksjonellFeilRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { BEHANDLING_ID, BehandlingTestdata } from '@testutils/testdata/behandlingTestdata';
import { FAGSAK_ID } from '@testutils/testdata/fagsakTestdata';
import { PersonResultatTestdata } from '@testutils/testdata/personResultatTestdata';
import { PersonTestdata } from '@testutils/testdata/personTestdata';
import { VedtaksperiodeTestdata } from '@testutils/testdata/vedtaksperiodeTestdata';
import { VilkårResultatTestdata } from '@testutils/testdata/vilkårResultatTestdata';
import { BehandlingSteg, type IBehandling } from '@typer/behandling';
import { PersonType } from '@typer/person';
import { VilkårType } from '@typer/vilkår';
import { HttpResponse, http } from 'msw';

import { expect, test } from '../fixtures';

const BARN_IDENT = '10022012345';
// msw matcher mot URL-kodet sti, så æøå må kodes.
const REGISTRER_SØKNAD_URL = encodeURI('/familie-ba-sak/api/behandlinger/:behandlingId/steg/registrer-søknad');

const GJELDENDE_UTBETALINGSPERIODER_URL = '/familie-ba-sak/api/fagsaker/:fagsakId/gjeldende-utbetalingsperioder';

const SØKER_IDENT = '12345678910';
// Slik backend lager advarselen når vilkår for personer som tas ut av behandlingen blir fjernet.
const FJERN_VILKÅR_ADVARSEL =
    'Du har gjort endringer i behandlingsgrunnlaget. Dersom du går videre vil vilkår for følgende personer fjernes:' +
    '\n01012212345:\n   - Er under 18 år\n   - Bor med søker\n';

function lagBehandlingIVilkårsvurdering(): IBehandling {
    return BehandlingTestdata.lagBehandling({
        steg: BehandlingSteg.VILKÅRSVURDERING,
        personer: [
            PersonTestdata.lagGrunnlagPerson({ personIdent: SØKER_IDENT, navn: 'Test Testersen' }),
            PersonTestdata.lagGrunnlagPerson({
                personIdent: BARN_IDENT,
                navn: 'Barn Testersen',
                type: PersonType.BARN,
                fødselsdato: '2020-02-10',
            }),
        ],
        personResultater: [
            PersonResultatTestdata.lagPersonResultat({
                personIdent: SØKER_IDENT,
                vilkårResultater: [
                    VilkårResultatTestdata.lagVilkårResultat({ id: 1, vilkårType: VilkårType.BOSATT_I_RIKET }),
                ],
            }),
            PersonResultatTestdata.lagPersonResultat({
                personIdent: BARN_IDENT,
                vilkårResultater: [
                    VilkårResultatTestdata.lagVilkårResultat({ id: 2, vilkårType: VilkårType.BOR_MED_SØKER }),
                ],
            }),
        ],
    });
}

test.describe('Registrer søknad', () => {
    test.beforeEach(async ({ page, apiMock }) => {
        apiMock.use(
            http.post<never, { ident: string }>('/familie-ba-sak/api/person', async ({ request }) => {
                const { ident } = await request.json();
                return HttpResponse.json(
                    byggSuksessRessurs(
                        PersonTestdata.lagPerson({
                            personIdent: ident,
                            forelderBarnRelasjon: [
                                PersonTestdata.lagForelderBarnRelasjon({
                                    navn: 'Barn Testersen',
                                    personIdent: BARN_IDENT,
                                }),
                            ],
                        })
                    )
                );
            })
        );

        await page.goto(`/fagsak/${FAGSAK_ID}/${BEHANDLING_ID}/registrer-soknad`);
        await expect(page.getByRole('heading', { name: 'Registrer opplysninger fra søknaden' })).toBeVisible();
    });

    test('skal kreve målform før søknaden kan registreres', async ({ page }) => {
        await page.getByRole('button', { name: 'Bekreft og fortsett' }).click();

        await expect(page.getByRole('radiogroup', { name: 'Målform' })).toContainText('Målform er påkrevd.');
        await expect(page).toHaveURL(/\/registrer-soknad$/);
    });

    test('skal registrere søknad med valgt barn og gå videre til vilkårsvurderingen', async ({ page, apiMock }) => {
        apiMock.use(
            http.post(REGISTRER_SØKNAD_URL, () =>
                HttpResponse.json(byggSuksessRessurs(lagBehandlingIVilkårsvurdering()))
            )
        );

        await page.getByRole('checkbox', { name: /Barn Testersen/ }).check();
        await page.getByRole('radio', { name: 'Bokmål' }).check();

        const registrerRequest = page.waitForRequest(request => request.url().includes('/steg/registrer-s'));
        await page.getByRole('button', { name: 'Bekreft og fortsett' }).click();

        expect((await registrerRequest).postDataJSON()).toMatchObject({
            søknad: {
                søkerMedOpplysninger: { ident: SØKER_IDENT, målform: 'NB' },
                barnaMedOpplysninger: [{ ident: BARN_IDENT, inkludertISøknaden: true }],
            },
            bekreftEndringerViaFrontend: false,
        });
        await expect(page).toHaveURL(new RegExp(`/fagsak/${FAGSAK_ID}/${BEHANDLING_ID}/vilkaarsvurdering$`));
        await expect(page.getByRole('heading', { name: 'Vilkårsvurdering', level: 1 })).toBeVisible();
    });

    test('skal vise løpende på barn med løpende utbetaling og tillate registrering uten avkrysset barn', async ({
        page,
        apiMock,
    }) => {
        apiMock.use(
            http.get(GJELDENDE_UTBETALINGSPERIODER_URL, () =>
                HttpResponse.json(
                    byggSuksessRessurs([
                        VedtaksperiodeTestdata.lagUtbetalingsperiode({
                            utbetalingsperiodeDetaljer: [
                                VedtaksperiodeTestdata.lagUtbetalingsperiodeDetalj({
                                    person: PersonTestdata.lagGrunnlagPerson({
                                        personIdent: BARN_IDENT,
                                        navn: 'Barn Testersen',
                                        type: PersonType.BARN,
                                    }),
                                }),
                            ],
                        }),
                    ])
                )
            ),
            http.post(REGISTRER_SØKNAD_URL, () =>
                HttpResponse.json(byggSuksessRessurs(lagBehandlingIVilkårsvurdering()))
            )
        );
        await page.reload();

        const barnCheckbox = page.getByRole('checkbox', { name: /Barn Testersen.*løpende/ });
        await expect(barnCheckbox).toBeVisible();
        await expect(barnCheckbox).not.toBeChecked();
        await page.getByRole('radio', { name: 'Bokmål' }).check();

        const registrerRequest = page.waitForRequest(request => request.url().includes('/steg/registrer-s'));
        await page.getByRole('button', { name: 'Bekreft og fortsett' }).click();

        expect((await registrerRequest).postDataJSON()).toMatchObject({
            søknad: { barnaMedOpplysninger: [{ ident: BARN_IDENT, inkludertISøknaden: false }] },
        });
        await expect(page).toHaveURL(new RegExp(`/fagsak/${FAGSAK_ID}/${BEHANDLING_ID}/vilkaarsvurdering$`));
    });

    test('skal vise feilmelding når utbetalingene på fagsaken ikke kan hentes', async ({ page, apiMock }) => {
        apiMock.use(
            http.get(GJELDENDE_UTBETALINGSPERIODER_URL, () =>
                HttpResponse.json(byggFeiletRessurs('Klarte ikke å hente utbetalingene.'))
            )
        );
        await page.reload();

        const feilmelding = page.getByRole('alert');
        await expect(feilmelding.getByRole('heading', { name: 'Kunne ikke hente utbetalinger' })).toBeVisible();
        await expect(feilmelding).toContainText('Klarte ikke å hente utbetalingene.');
    });

    test('skal be om bekreftelse når backend krever det', async ({ page, apiMock }) => {
        const mottatteBekreftelser: boolean[] = [];
        apiMock.use(
            http.post<never, { bekreftEndringerViaFrontend: boolean }>(REGISTRER_SØKNAD_URL, async ({ request }) => {
                const { bekreftEndringerViaFrontend } = await request.json();
                mottatteBekreftelser.push(bekreftEndringerViaFrontend);
                if (!bekreftEndringerViaFrontend) {
                    return HttpResponse.json(byggFunksjonellFeilRessurs(FJERN_VILKÅR_ADVARSEL));
                }
                return HttpResponse.json(byggSuksessRessurs(lagBehandlingIVilkårsvurdering()));
            })
        );

        await page.getByRole('checkbox', { name: /Barn Testersen/ }).check();
        await page.getByRole('radio', { name: 'Bokmål' }).check();
        await page.getByRole('button', { name: 'Bekreft og fortsett' }).click();

        const modal = page.getByRole('dialog', { name: 'Er du sikker på at du vil gå videre?' });
        await expect(modal.getByText('Dersom du går videre vil vilkår for følgende personer fjernes:')).toBeVisible();

        await modal.getByRole('button', { name: 'Ja' }).click();

        await expect(page).toHaveURL(new RegExp(`/fagsak/${FAGSAK_ID}/${BEHANDLING_ID}/vilkaarsvurdering$`));
        expect(mottatteBekreftelser).toEqual([false, true]);
    });
});

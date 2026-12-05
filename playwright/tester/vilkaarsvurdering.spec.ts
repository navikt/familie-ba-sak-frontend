import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import type { Page } from '@playwright/test';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import { lagSamhandler } from '@testutils/testdata/samhandlerTestdata';
import { BehandlingSteg } from '@typer/behandling';
import { FagsakType } from '@typer/fagsak';
import { Regelverk, Resultat, VilkårType } from '@typer/vilkår';
import { HttpResponse, http } from 'msw';

import {
    BARN_NAVN,
    lagBehandlingPåSteg,
    lagPersonResultater,
    SØKER_IDENT,
    SØKER_NAVN,
    vilkårResultatId,
} from '../behandlingsdata';
import { lagBehandlingsmock } from '../behandlingsmock';
import { expect, test } from '../fixtures';

const VILKÅRSVURDERING_STEG_URL = encodeURI('/familie-ba-sak/api/behandlinger/1/steg/vilkårsvurdering');

/** Går til lenken i feiloppsummeringen og sjekker at raden den hopper til ikke ligger bak en sticky personlinje. */
async function gåTilFeilOgForventSynligRad(page: Page, feilmelding: string) {
    await page.getByRole('link', { name: feilmelding }).click();

    // :target er raden lenken hoppet til. Punktet rett under radens øverste kant skal treffe raden, ikke personlinjen
    await expect
        .poll(() =>
            page.locator(':target').evaluate(rad => {
                const { left, top, width } = rad.getBoundingClientRect();
                return rad.contains(document.elementFromPoint(left + width / 2, top + 2));
            })
        )
        .toBe(true);
}

test.describe('Vilkårsvurdering', () => {
    test('skal vise vilkårene for søker og barn', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING));
        apiMock.use(...behandlingsmock.handlers);

        await page.goto('/fagsak/1/1/vilkaarsvurdering');

        await expect(page.getByRole('heading', { name: 'Vilkårsvurdering', level: 1 })).toBeVisible();
        await expect(page.getByRole('heading', { name: new RegExp(`^${SØKER_NAVN}`) })).toBeVisible();
        await expect(page.getByRole('heading', { name: new RegExp(`^${BARN_NAVN}`) })).toBeVisible();

        // Personer der alle vilkår er vurdert vises lukket. Knappen bytter navn når den trykkes, så .first() treffer
        // neste person hver gang.
        const visVilkårsvurdering = page.getByRole('button', { name: 'Vis vilkårsvurdering' });
        await expect(visVilkårsvurdering).toHaveCount(2);
        await visVilkårsvurdering.first().click();
        await visVilkårsvurdering.first().click();

        await expect(page.getByRole('heading', { name: 'Bosatt i riket' })).toHaveCount(2);
        await expect(page.getByRole('heading', { name: 'Lovlig opphold' })).toHaveCount(2);
        await expect(page.getByRole('heading', { name: 'Under 18 år' })).toBeVisible();
        await expect(page.getByRole('heading', { name: 'Bor fast hos søker' })).toBeVisible();
        await expect(page.getByRole('cell', { name: 'Oppfylt' })).toHaveCount(7);
        await expect(page.getByText(/Saken ble migrert fra Infotrygd/)).toBeHidden();
    });

    test('skal vise når saken ble migrert fra Infotrygd', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING));
        apiMock.use(
            ...behandlingsmock.handlers,
            http.get('/familie-ba-sak/api/behandlinger/:behandlingId/migreringsdato', () =>
                HttpResponse.json(byggSuksessRessurs('2020-02-01'))
            )
        );

        await page.goto('/fagsak/1/1/vilkaarsvurdering');

        await expect(page.getByText('Saken ble migrert fra Infotrygd: 01.02.2020')).toBeVisible();
    });

    test('skal varsle når migreringsdatoen ikke kan hentes', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING));
        apiMock.use(
            ...behandlingsmock.handlers,
            http.get('/familie-ba-sak/api/behandlinger/:behandlingId/migreringsdato', () =>
                HttpResponse.json(byggFeiletRessurs('Klarte ikke å hente migreringsdatoen.'))
            )
        );

        await page.goto('/fagsak/1/1/vilkaarsvurdering');

        const varsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', { name: 'Klarte ikke å sjekke om saken er migrert fra Infotrygd' }),
        });
        await expect(varsel).toBeVisible();
        await expect(varsel).toContainText('Klarte ikke å hente migreringsdatoen.');
        await expect(page.getByRole('heading', { name: new RegExp(`^${SØKER_NAVN}`) })).toBeVisible();
    });

    test('skal ikke gå videre før alle vilkår er vurdert', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(
            lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
            })
        );
        apiMock.use(...behandlingsmock.handlers);
        const stegkall: string[] = [];
        page.on('request', request => {
            if (request.method() === 'POST' && request.url().endsWith(VILKÅRSVURDERING_STEG_URL)) {
                stegkall.push(request.url());
            }
        });

        await page.goto('/fagsak/1/1/vilkaarsvurdering');
        await page.getByRole('button', { name: 'Neste steg' }).click();

        await expect(page.getByRole('heading', { name: 'For å gå videre må du rette opp følgende:' })).toBeVisible();
        await expect(
            page.getByRole('link', { name: "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig" })
        ).toBeVisible();
        await expect(page).toHaveURL(/\/vilkaarsvurdering$/);
        expect(stegkall).toEqual([]);
    });

    // Personlinjene er høyest ved 1024px bredde, så testene under kjører der
    test.describe('lenkene i feiloppsummeringen', () => {
        test.beforeEach(async ({ page }) => {
            await page.setViewportSize({ width: 1024, height: 768 });
        });

        test('skal ikke skjule vilkåret bak personlinjen', async ({ page, apiMock }) => {
            const behandlingsmock = lagBehandlingsmock(
                lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                    personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
                })
            );
            apiMock.use(...behandlingsmock.handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            await page.getByRole('button', { name: 'Neste steg' }).click();

            await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig");
        });

        test('skal åpne en lukket person når man går til en feil hos den', async ({ page, apiMock }) => {
            const [søker, barn] = lagPersonResultater();
            const behandlingsmock = lagBehandlingsmock(
                lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                    personResultater: [{ ...søker, andreVurderinger: [lagAnnenVurdering()] }, barn],
                })
            );
            apiMock.use(...behandlingsmock.handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            // Alle vilkårene er vurdert, så begge personene starter lukket
            await expect(page.getByRole('button', { name: 'Vis vilkårsvurdering' })).toHaveCount(2);
            await page.getByRole('button', { name: 'Neste steg' }).click();

            await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Opplysningsplikt' er ikke fullstendig");

            // Samme lenke igjen etter at personen er lukket. Hashen endres ikke, så det er lenken selv som må åpne personen
            await page.getByRole('button', { name: 'Skjul vilkårsvurdering' }).click();
            await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Opplysningsplikt' er ikke fullstendig");
        });

        test('skal ikke skjule vilkåret bak institusjonslinjen når navnet går over flere linjer', async ({
            page,
            apiMock,
        }) => {
            const [, barn] = lagPersonResultater();
            const behandlingsmock = lagBehandlingsmock(
                lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                    personResultater: [
                        {
                            ...barn,
                            vilkårResultater: barn.vilkårResultater.map(vilkår =>
                                vilkår.vilkårType === VilkårType.BOSATT_I_RIKET
                                    ? { ...vilkår, resultat: Resultat.IKKE_VURDERT }
                                    : vilkår
                            ),
                            andreVurderinger: [lagAnnenVurdering()],
                        },
                    ],
                }),
                {
                    fagsak: lagFagsak({
                        fagsakType: FagsakType.INSTITUSJON,
                        institusjon: { orgNummer: '974652293', tssEksternId: '80000123456' },
                    }),
                }
            );
            apiMock.use(
                ...behandlingsmock.handlers,
                http.get('/familie-ba-sak/api/samhandler/behandling/:behandlingId', () =>
                    HttpResponse.json(
                        // Rundt 100 tegn, som er det lengste navnet 18rem i CSS-en dekker
                        byggSuksessRessurs(
                            lagSamhandler({
                                navn: 'Barneverntjenesten i Nordre Follo kommune, avdeling for fosterhjem og beredskapshjem i Akershus',
                            })
                        )
                    )
                )
            );

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            await page.getByRole('button', { name: 'Neste steg' }).click();

            // Både en annen vurdering og et vilkår
            await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Opplysningsplikt' er ikke fullstendig");
            await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig");
        });
    });

    test('skal lagre vurderingen av et vilkår og gå videre til behandlingsresultatet', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(
            lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
            })
        );
        apiMock.use(...behandlingsmock.handlers);
        const bosattIRiketId = vilkårResultatId(SØKER_IDENT, VilkårType.BOSATT_I_RIKET);

        await page.goto('/fagsak/1/1/vilkaarsvurdering');

        const skjema = page.locator('form').filter({ has: page.getByRole('radiogroup', { name: /bosatt i riket/ }) });
        await skjema.getByRole('button', { name: 'Ferdig' }).click();
        await expect(skjema.getByText('Resultat er ikke satt')).toBeVisible();

        await skjema.getByRole('radio', { name: 'Ja' }).check();
        await skjema.getByLabel('F.o.m').fill('10.02.2020');
        await skjema.getByLabel(/^Begrunnelse/).fill('Søker har bodd i Norge hele livet.');

        const lagreRequest = page.waitForRequest(
            request =>
                request.method() === 'PUT' &&
                request.url().endsWith(`/familie-ba-sak/api/vilkaarsvurdering/1/${bosattIRiketId}`)
        );
        await skjema.getByRole('button', { name: 'Ferdig' }).click();

        expect((await lagreRequest).postDataJSON()).toEqual({
            personIdent: SØKER_IDENT,
            vilkårResultater: [
                expect.objectContaining({
                    id: bosattIRiketId,
                    vilkårType: VilkårType.BOSATT_I_RIKET,
                    resultat: Resultat.OPPFYLT,
                    periodeFom: '2020-02-10',
                    begrunnelse: 'Søker har bodd i Norge hele livet.',
                    vurderesEtter: Regelverk.NASJONALE_REGLER,
                }),
            ],
            andreVurderinger: [],
        });
        await expect(skjema).toBeHidden();

        const stegRequest = page.waitForRequest(
            request => request.method() === 'POST' && request.url().endsWith(VILKÅRSVURDERING_STEG_URL)
        );
        await page.getByRole('button', { name: 'Neste steg' }).click();
        await stegRequest;

        await expect(page).toHaveURL(/\/fagsak\/1\/1\/tilkjent-ytelse$/);
        await expect(page.getByRole('heading', { name: 'Behandlingsresultat' })).toBeVisible();
    });
});

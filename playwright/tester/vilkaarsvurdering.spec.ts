import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import type { Page } from '@playwright/test';
import { lagAnnenVurdering } from '@testutils/testdata/annenVurderingTestdata';
import { lagFagsak } from '@testutils/testdata/fagsakTestdata';
import {
    lagManglendeFinnmarkSvalbardMerking,
    lagManglendeMerkinger,
} from '@testutils/testdata/manglendeMerkingerTestdata';
import { type BehandlingId, BehandlingSteg } from '@typer/behandling';
import { Regelverk, Resultat, VilkårType } from '@typer/vilkår';
import { HttpResponse, http } from 'msw';

import {
    BARN_IDENT,
    BARN_NAVN,
    lagBehandlingPåSteg,
    lagPersonResultater,
    SØKER_IDENT,
    SØKER_NAVN,
    vilkårResultatId,
} from '../behandlingsdata';
import { lagBehandlingsmock } from '../behandlingsmock';
import { expect, test } from '../fixtures';

const MANGLENDE_MERKINGER_URL = '/familie-ba-sak/api/vilkaarsvurdering/:behandlingId/manglende-merkinger';

function vilkårsvurderingStegUrl(behandlingId: BehandlingId) {
    return encodeURI(`/familie-ba-sak/api/behandlinger/${behandlingId}/steg/vilkårsvurdering`);
}

async function gåTilFeilOgForventSynligRad(page: Page, feilmelding: string) {
    await page.getByRole('link', { name: feilmelding }).click();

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
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING);

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(...behandlingsmock.handlers);

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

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
        await expect(page.getByRole('heading', { name: 'Bosatt på Svalbard' })).toBeHidden();
        await expect(
            page.getByRole('heading', { name: 'Forretningsadresse i Finnmark eller Nord-Troms' })
        ).toBeHidden();
    });

    test('skal vise når saken ble migrert fra Infotrygd', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING);

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(
            ...behandlingsmock.handlers,
            http.get('/familie-ba-sak/api/behandlinger/:behandlingId/migreringsdato', () =>
                HttpResponse.json(byggSuksessRessurs('2020-02-01'))
            )
        );

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        await expect(page.getByText('Saken ble migrert fra Infotrygd: 01.02.2020')).toBeVisible();
    });

    test('skal varsle når migreringsdatoen ikke kan hentes', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING);

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(
            ...behandlingsmock.handlers,
            http.get('/familie-ba-sak/api/behandlinger/:behandlingId/migreringsdato', () =>
                HttpResponse.json(byggFeiletRessurs('Klarte ikke å hente migreringsdatoen.'))
            )
        );

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        const varsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', { name: 'Klarte ikke å sjekke om saken er migrert fra Infotrygd' }),
        });
        await expect(varsel).toBeVisible();
        await expect(varsel).toContainText('Klarte ikke å hente migreringsdatoen.');
        await expect(page.getByRole('heading', { name: new RegExp(`^${SØKER_NAVN}`) })).toBeVisible();
    });

    test('skal varsle om manglende Svalbard- og Finnmark-merking', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING);

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(
            ...behandlingsmock.handlers,
            http.get(MANGLENDE_MERKINGER_URL, () =>
                HttpResponse.json(
                    byggSuksessRessurs(
                        lagManglendeMerkinger({
                            manglendeSvalbardmerking: [
                                lagManglendeFinnmarkSvalbardMerking({
                                    ident: BARN_IDENT,
                                    manglendeFinnmarkSvalbardMerkingPerioder: [
                                        { fom: '2025-10-01', tom: '2025-12-31' },
                                    ],
                                }),
                            ],
                            manglendeFinnmarkmerking: lagManglendeFinnmarkSvalbardMerking({
                                ident: SØKER_IDENT,
                                manglendeFinnmarkSvalbardMerkingPerioder: [{ fom: '2026-01-01', tom: '2026-03-31' }],
                            }),
                        })
                    )
                )
            )
        );

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        const svalbardvarsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', { name: 'Bosatt på Svalbard' }),
        });
        await expect(svalbardvarsel.getByRole('row', { name: `${BARN_IDENT} 01.10.2025 - 31.12.2025` })).toBeVisible();
        const finnmarkvarsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', { name: 'Forretningsadresse i Finnmark eller Nord-Troms' }),
        });
        await expect(finnmarkvarsel.getByRole('row', { name: `${SØKER_IDENT} 01.01.2026 - 31.03.2026` })).toBeVisible();
    });

    test('skal varsle når manglende merkinger ikke kan hentes', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING);

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(
            ...behandlingsmock.handlers,
            http.get(MANGLENDE_MERKINGER_URL, () =>
                HttpResponse.json(byggFeiletRessurs('Klarte ikke å hente manglende merkinger.'))
            )
        );

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        const varsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', {
                name: 'Klarte ikke å sjekke om «Bosatt på Svalbard» eller «Bosatt i Finnmark/Nord-Troms» mangler i vilkårene',
            }),
        });
        await expect(varsel).toBeVisible();
        await expect(varsel).toContainText('Klarte ikke å hente manglende merkinger.');
        await expect(page.getByRole('heading', { name: new RegExp(`^${SØKER_NAVN}`) })).toBeVisible();
    });

    test('skal hente manglende merkinger på nytt når et vilkår er lagret', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
            personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
        });

        const behandlingsmock = lagBehandlingsmock(behandling);

        let manglendeMerkinger = lagManglendeMerkinger({
            manglendeSvalbardmerking: [lagManglendeFinnmarkSvalbardMerking({ ident: SØKER_IDENT })],
        });

        apiMock.use(
            ...behandlingsmock.handlers,
            http.get(MANGLENDE_MERKINGER_URL, () => HttpResponse.json(byggSuksessRessurs(manglendeMerkinger)))
        );

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        const svalbardvarsel = page.getByRole('alert').filter({
            has: page.getByRole('heading', { name: 'Bosatt på Svalbard' }),
        });
        await expect(svalbardvarsel).toBeVisible();

        manglendeMerkinger = lagManglendeMerkinger();

        const skjema = page.locator('form').filter({ has: page.getByRole('radiogroup', { name: /bosatt i riket/ }) });
        await skjema.getByRole('radio', { name: 'Ja' }).check();
        await skjema.getByLabel('F.o.m').fill('10.02.2020');
        await skjema.getByLabel(/^Begrunnelse/).fill('Søker har bodd i Norge hele livet.');
        await skjema.getByRole('button', { name: 'Ferdig' }).click();

        await expect(skjema).toBeHidden();
        await expect(svalbardvarsel).toBeHidden();
    });

    test('skal ikke gå videre før alle vilkår er vurdert', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
            personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
        });

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(...behandlingsmock.handlers);

        const stegkall: string[] = [];

        page.on('request', request => {
            if (
                request.method() === 'POST' &&
                request.url().endsWith(vilkårsvurderingStegUrl(behandling.behandlingId))
            ) {
                stegkall.push(request.url());
            }
        });

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);
        await page.getByRole('button', { name: 'Neste steg' }).click();

        await expect(page.getByRole('heading', { name: 'For å gå videre må du rette opp følgende:' })).toBeVisible();
        await expect(
            page.getByRole('link', { name: "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig" })
        ).toBeVisible();
        await expect(page).toHaveURL(/\/vilkaarsvurdering$/);
        expect(stegkall).toEqual([]);
    });

    test('skal ikke skjule vilkåret bak personlinjen når man går til det fra feiloppsummeringen', async ({
        page,
        apiMock,
    }) => {
        const fagsak = lagFagsak();
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
            personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
        });
        const behandlingsmock = lagBehandlingsmock(behandling, { fagsak });
        apiMock.use(...behandlingsmock.handlers);

        await page.goto(`/fagsak/${fagsak.id}/${behandling.behandlingId}/vilkaarsvurdering`);
        await page.getByRole('button', { name: 'Neste steg' }).click();

        await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig");
    });

    test('skal åpne en lukket person når man går til en feil hos den fra feiloppsummeringen', async ({
        page,
        apiMock,
    }) => {
        const [søker, barn] = lagPersonResultater();
        const fagsak = lagFagsak();
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
            personResultater: [{ ...søker, andreVurderinger: [lagAnnenVurdering()] }, barn],
        });
        const behandlingsmock = lagBehandlingsmock(behandling, { fagsak });
        apiMock.use(...behandlingsmock.handlers);

        await page.goto(`/fagsak/${fagsak.id}/${behandling.behandlingId}/vilkaarsvurdering`);
        await expect(page.getByRole('button', { name: 'Vis vilkårsvurdering' })).toHaveCount(2);
        await page.getByRole('button', { name: 'Neste steg' }).click();

        await gåTilFeilOgForventSynligRad(page, "Et vilkår av typen 'Opplysningsplikt' er ikke fullstendig");
    });

    test('skal lagre vurderingen av et vilkår og gå videre til behandlingsresultatet', async ({ page, apiMock }) => {
        const behandling = lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
            personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
        });

        const behandlingsmock = lagBehandlingsmock(behandling);

        apiMock.use(...behandlingsmock.handlers);

        const bosattIRiketId = vilkårResultatId(SØKER_IDENT, VilkårType.BOSATT_I_RIKET);

        await page.goto(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/vilkaarsvurdering`);

        const skjema = page.locator('form').filter({ has: page.getByRole('radiogroup', { name: /bosatt i riket/ }) });
        await skjema.getByRole('button', { name: 'Ferdig' }).click();
        await expect(skjema.getByText('Resultat er ikke satt')).toBeVisible();

        await skjema.getByRole('radio', { name: 'Ja' }).check();
        await skjema.getByLabel('F.o.m').fill('10.02.2020');
        await skjema.getByLabel(/^Begrunnelse/).fill('Søker har bodd i Norge hele livet.');

        const lagreRequest = page.waitForRequest(
            request =>
                request.method() === 'PUT' &&
                request
                    .url()
                    .endsWith(`/familie-ba-sak/api/vilkaarsvurdering/${behandling.behandlingId}/${bosattIRiketId}`)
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
            request =>
                request.method() === 'POST' && request.url().endsWith(vilkårsvurderingStegUrl(behandling.behandlingId))
        );
        await page.getByRole('button', { name: 'Neste steg' }).click();
        await stegRequest;

        await expect(page).toHaveURL(
            new RegExp(`/fagsak/${behandling.fagsakId}/${behandling.behandlingId}/tilkjent-ytelse$`)
        );
        await expect(page.getByRole('heading', { name: 'Behandlingsresultat' })).toBeVisible();
    });
});

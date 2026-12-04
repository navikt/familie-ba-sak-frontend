import { byggFeiletRessurs, byggSuksessRessurs } from '@navikt/familie-typer';
import { BehandlingSteg } from '@typer/behandling';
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

    for (const viewport of [
        { width: 1280, height: 720 },
        { width: 700, height: 420 },
    ]) {
        test(`skal ikke skjule vilkåret bak personlinjen når man går til det fra feiloppsummeringen (${viewport.width}x${viewport.height})`, async ({
            page,
            apiMock,
        }) => {
            const behandlingsmock = lagBehandlingsmock(
                lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
                    personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
                })
            );
            apiMock.use(...behandlingsmock.handlers);
            await page.setViewportSize(viewport);
            const bosattIRiketId = vilkårResultatId(SØKER_IDENT, VilkårType.BOSATT_I_RIKET);
            const rad = page.locator(`[id="vilkår_${VilkårType.BOSATT_I_RIKET}_${bosattIRiketId}"]`);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            await page.getByRole('button', { name: 'Neste steg' }).click();
            await page.getByRole('link', { name: "Et vilkår av typen 'Bosatt i riket' er ikke fullstendig" }).focus();
            await page.keyboard.press('Enter');

            // Både øverste kant og midten av raden må være synlige, ikke dekket av den sticky personlinjen
            await expect
                .poll(() =>
                    rad.evaluate(element => {
                        const { left, top, width, height } = element.getBoundingClientRect();
                        const x = left + width / 2;
                        return [top + 2, top + height / 2].every(y =>
                            element.contains(document.elementFromPoint(x, y))
                        );
                    })
                )
                .toBe(true);

            // Tastaturet skal fortsette fra raden, ikke fra feiloppsummeringen
            await page.keyboard.press('Tab');
            expect(await rad.evaluate(element => element.contains(document.activeElement))).toBe(true);
        });
    }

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

import { BehandlingSteg } from '@typer/behandling';
import { Resultat, VilkårType } from '@typer/vilkår';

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

// Mains tester kjører dagens løsning. Her ligger det som bare finnes i konsept 2 og 3.

function lagBehandlingMedIkkeVurdertBosattIRiket() {
    return lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, {
        personResultater: lagPersonResultater({ ikkeVurderteVilkårForSøker: [VilkårType.BOSATT_I_RIKET] }),
    });
}

test.describe('UI-konsepter', () => {
    test.describe('bryteren', () => {
        test.use({ konsept: null });

        test('skal starte i konsept 2 og kunne bytte konsept med bryteren i headeren', async ({ page, apiMock }) => {
            apiMock.use(...lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING)).handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            const konseptvelger = page.getByRole('radiogroup', { name: 'Velg UI-konsept' });

            await expect(page.getByRole('navigation', { name: 'Personer i behandlingen' })).toBeVisible();

            await konseptvelger.getByRole('radio', { name: 'Konsept 3' }).click();
            await expect(page.getByRole('navigation', { name: 'Oppgaver i behandlingen' })).toBeVisible();
            await expect(page.getByRole('navigation', { name: 'Personer i behandlingen' })).toBeHidden();

            await konseptvelger.getByRole('radio', { name: 'Dagens' }).click();
            await expect(page.getByRole('link', { name: '1. Registrer søknad' })).toBeVisible();
            await expect(page.getByRole('navigation', { name: 'Behandlingssteg' })).toBeHidden();

            // Valget huskes etter omlasting
            await page.reload();
            await expect(page.getByRole('link', { name: '1. Registrer søknad' })).toBeVisible();
        });
    });

    test.describe('konsept 2', () => {
        test.use({ konsept: 'konsept-2' });

        test('skal vise én person om gangen og bytte person i personmenyen', async ({ page, apiMock }) => {
            apiMock.use(...lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING)).handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');

            // Søker vises først, de andre personene velges i personmenyen til venstre
            await expect(page.getByRole('region', { name: SØKER_NAVN })).toBeVisible();
            await expect(page.getByRole('region', { name: BARN_NAVN })).toBeHidden();
            await expect(page.getByRole('heading', { name: 'Bosatt i riket' })).toBeVisible();
            await expect(page.getByRole('cell', { name: 'Oppfylt' })).toHaveCount(2);

            await page
                .getByRole('navigation', { name: 'Personer i behandlingen' })
                .getByRole('link', { name: /Barn \(\d+ år\)/ })
                .click();

            await expect(page.getByRole('region', { name: BARN_NAVN })).toBeVisible();
            await expect(page.getByRole('region', { name: SØKER_NAVN })).toBeHidden();
            await expect(page.getByRole('heading', { name: 'Bor fast hos søker' })).toBeVisible();
            await expect(page.getByRole('cell', { name: 'Oppfylt' })).toHaveCount(5);
        });

        test('skal lagre et vilkår i vilkårskortet og skjule personmenyen på neste steg', async ({ page, apiMock }) => {
            apiMock.use(...lagBehandlingsmock(lagBehandlingMedIkkeVurdertBosattIRiket()).handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');

            const skjema = page
                .locator('form')
                .filter({ has: page.getByRole('radiogroup', { name: /bosatt i riket/ }) });
            await skjema.getByRole('radio', { name: 'Ja' }).check();
            await skjema.getByLabel('F.o.m').fill('10.02.2020');
            await skjema.getByLabel(/^Begrunnelse/).fill('Søker har bodd i Norge hele livet.');

            const lagreRequest = page.waitForRequest(
                request =>
                    request.method() === 'PUT' &&
                    request
                        .url()
                        .endsWith(
                            `/familie-ba-sak/api/vilkaarsvurdering/1/${vilkårResultatId(SØKER_IDENT, VilkårType.BOSATT_I_RIKET)}`
                        )
            );
            await skjema.getByRole('button', { name: 'Ferdig' }).click();
            expect((await lagreRequest).postDataJSON()).toEqual(
                expect.objectContaining({
                    personIdent: SØKER_IDENT,
                    vilkårResultater: [expect.objectContaining({ resultat: Resultat.OPPFYLT })],
                })
            );
            await expect(skjema).toBeHidden();

            await page.getByRole('button', { name: 'Neste steg' }).click();

            await expect(page.getByRole('heading', { name: 'Behandlingsresultat', level: 1 })).toBeVisible();
            // Personmenyen hører til vilkårsvurderingen og vises ikke på de andre stegene
            await expect(page.getByRole('navigation', { name: 'Personer i behandlingen' })).toBeHidden();
        });

        test('skal gjøre steg behandlingen ikke har kommet til utilgjengelige, og åpne tidligere steg', async ({
            page,
            apiMock,
        }) => {
            apiMock.use(...lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING)).handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            const stegvelger = page.getByRole('navigation', { name: 'Behandlingssteg' });

            // Lenkenavnet starter med statusikonets tittel, f.eks. «Utført Registrer søknad»
            await expect(stegvelger.getByRole('link', { name: /Vedtak$/ })).toHaveAttribute('aria-disabled', 'true');

            await stegvelger.getByRole('link', { name: /Registrer søknad$/ }).click();
            await expect(
                page.getByRole('heading', { level: 1, name: 'Registrer opplysninger fra søknaden' })
            ).toBeVisible();
        });
    });

    test.describe('konsept 3', () => {
        test.use({ konsept: 'konsept-3' });

        test('skal vise ikke vurderte vilkår som oppgaver, og alle vilkår etter «Se alle vilkår»', async ({
            page,
            apiMock,
        }) => {
            apiMock.use(...lagBehandlingsmock(lagBehandlingMedIkkeVurdertBosattIRiket()).handlers);

            await page.goto('/fagsak/1/1/vilkaarsvurdering');
            const oppgavemeny = page.getByRole('navigation', { name: 'Oppgaver i behandlingen' });

            await expect(oppgavemeny.getByText('1 oppgaver · 1 uavklarte vilkår')).toBeVisible();
            await expect(oppgavemeny.getByRole('link')).toHaveCount(1);
            await expect(oppgavemeny.getByRole('link', { name: /Bosatt i riket/ })).toBeVisible();

            await oppgavemeny.getByRole('button', { name: 'Se alle vilkår' }).click();
            await expect(oppgavemeny.getByRole('link')).toHaveCount(7);

            await oppgavemeny.getByRole('link', { name: 'Bor fast hos søker' }).click();
            await expect(page.getByRole('region', { name: BARN_NAVN })).toBeVisible();
            await expect(page.getByRole('heading', { name: 'Bor fast hos søker' })).toBeInViewport();
        });
    });
});

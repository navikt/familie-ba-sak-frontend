import { byggSuksessRessurs } from '@navikt/familie-typer';
import { BehandlingStatus, BehandlingSteg, type ISettPåVent, SettPåVentÅrsak } from '@typer/behandling';
import { addDays, format, parseISO } from 'date-fns';
import { HttpResponse, http } from 'msw';

import { lagBehandlingPåSteg } from '../behandlingsdata';
import { lagBehandlingsmock } from '../behandlingsmock';
import { expect, test } from '../fixtures';

const SETT_PÅ_VENT_URL = encodeURI('/familie-ba-sak/api/sett-på-vent/:behandlingId');
const FORTSETT_BEHANDLING_URL = encodeURI('/familie-ba-sak/api/sett-på-vent/:behandlingId/fortsettbehandling');

function formaterDato(isoDato: string) {
    return format(parseISO(isoDato), 'dd.MM.yyyy');
}

function lagFristOmDager(dager: number) {
    return format(addDays(new Date(), dager), 'yyyy-MM-dd');
}

function lagBehandlingsmockPåVent(aktivSettPåVent: ISettPåVent) {
    return lagBehandlingsmock(
        lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING, { status: BehandlingStatus.SATT_PÅ_VENT }),
        { aktivSettPåVent }
    );
}

test.describe('Sett på vent', () => {
    test('skal vise at behandlingen er satt på vent uten å laste siden på nytt', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmock(lagBehandlingPåSteg(BehandlingSteg.VILKÅRSVURDERING));
        let frist = '';
        apiMock.use(
            ...behandlingsmock.handlers,
            http.post<never, ISettPåVent>(SETT_PÅ_VENT_URL, async ({ request }) => {
                const settPåVent = await request.json();
                frist = settPåVent.frist;
                behandlingsmock.oppdaterAktivSettPåVent(settPåVent);
                return HttpResponse.json(
                    byggSuksessRessurs(behandlingsmock.oppdater({ status: BehandlingStatus.SATT_PÅ_VENT }))
                );
            })
        );

        await page.goto('/fagsak/1/1/vilkaarsvurdering');
        await expect(page.getByRole('heading', { name: 'Vilkårsvurdering', level: 1 })).toBeVisible();
        await expect(page.getByText(/Fortsett behandling via menyen\./)).toBeHidden();

        await page.getByRole('button', { name: 'Meny', exact: true }).click();
        await page.getByRole('menuitem', { name: 'Sett behandling på vent' }).click();
        const dialog = page.getByRole('dialog', { name: 'Sett behandling på vent' });
        await dialog.getByLabel('Årsak').selectOption({ label: 'Avventer dokumentasjon' });
        await dialog.getByRole('button', { name: 'Bekreft' }).click();

        await expect(dialog).toBeHidden();
        await expect(
            page.getByText(
                `Årsak: Avventer dokumentasjon. Frist: ${formaterDato(frist)}. Fortsett behandling via menyen.`
            )
        ).toBeVisible();
    });

    test('skal vise ny frist når ventingen endres', async ({ page, apiMock }) => {
        const gammelFrist = lagFristOmDager(7);
        const nyFrist = lagFristOmDager(14);
        const behandlingsmock = lagBehandlingsmockPåVent({
            frist: gammelFrist,
            årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON,
        });
        apiMock.use(
            ...behandlingsmock.handlers,
            http.put<never, ISettPåVent>(SETT_PÅ_VENT_URL, async ({ request }) => {
                behandlingsmock.oppdaterAktivSettPåVent(await request.json());
                return HttpResponse.json(byggSuksessRessurs(behandlingsmock.hent()));
            })
        );

        await page.goto('/fagsak/1/1/vilkaarsvurdering');

        const dialog = page.getByRole('dialog', { name: 'Endre ventende behandling' });
        await expect(
            page.getByText(`Frist: ${formaterDato(gammelFrist)}. Fortsett behandling via menyen.`)
        ).toBeVisible();
        await dialog.getByLabel('Frist').fill(formaterDato(nyFrist));
        await dialog.getByRole('button', { name: 'Oppdater' }).click();

        await expect(dialog).toBeHidden();
        await expect(page.getByText(`Frist: ${formaterDato(nyFrist)}. Fortsett behandling via menyen.`)).toBeVisible();
    });

    test('skal fjerne varselet når behandlingen tas av vent', async ({ page, apiMock }) => {
        const behandlingsmock = lagBehandlingsmockPåVent({
            frist: lagFristOmDager(7),
            årsak: SettPåVentÅrsak.AVVENTER_DOKUMENTASJON,
        });
        apiMock.use(
            ...behandlingsmock.handlers,
            http.put(FORTSETT_BEHANDLING_URL, () => {
                behandlingsmock.oppdaterAktivSettPåVent(null);
                return HttpResponse.json(
                    byggSuksessRessurs(behandlingsmock.oppdater({ status: BehandlingStatus.UTREDES }))
                );
            })
        );

        await page.goto('/fagsak/1/1/vilkaarsvurdering');
        await page
            .getByRole('dialog', { name: 'Endre ventende behandling' })
            .getByRole('button', { name: 'Avbryt' })
            .click();
        await expect(page.getByText(/Fortsett behandling via menyen\./)).toBeVisible();

        await page.getByRole('button', { name: 'Meny', exact: true }).click();
        await page.getByRole('menuitem', { name: 'Fortsett behandling' }).click();
        const dialog = page.getByRole('dialog', { name: 'Fortsett behandling' });
        await dialog.getByRole('button', { name: 'Ja, fortsett' }).click();

        await expect(dialog).toBeHidden();
        await expect(page.getByText(/Fortsett behandling via menyen\./)).toBeHidden();
    });
});

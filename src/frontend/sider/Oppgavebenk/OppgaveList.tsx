import { BodyLong, BodyShort, Box, HStack, Loader, LocalAlert, Table, Tooltip } from '@navikt/ds-react';
import { RessursStatus } from '@navikt/familie-typer';
import {
    hentBehandlingstemanavn,
    hentBehandlingstypenavn,
    hentEnhetsnavn,
    hentFolkeregisterident,
    hentOppgavetypenavn,
    hentPrioritetsnavn,
} from '@typer/oppgave';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';
import { useMemo } from 'react';

import { oppgaveSideLimit, useOppgavebenkContext } from './OppgavebenkContext';
import { OppgaveDirektelenke } from './OppgaveDirektelenke';
import Styles from './OppgaveList.module.css';
import { OppgavelisteNavigator } from './OppgavelisteNavigator';
import { OppgavelisteSaksbehandler } from './OppgavelisteSaksbehandler';
import { usePaginationContext } from './PaginationContext';
import { Sorteringsnøkkel, sorterOppgaver } from './sortering';

export function OppgaveList() {
    const { oppgaver, sortering, settOgLagreSortering } = useOppgavebenkContext();
    const { page, setPage } = usePaginationContext();

    const sorterteOppgaver = useMemo(
        () => (oppgaver.status === RessursStatus.SUKSESS ? sorterOppgaver(oppgaver.data.oppgaver, sortering) : []),
        [oppgaver, sortering]
    );

    const oppgaverPåDenneSiden = sorterteOppgaver.slice((page - 1) * oppgaveSideLimit, page * oppgaveSideLimit);

    return (
        <Box as={'section'}>
            <OppgavelisteNavigator />
            <Box as={'div'} className={Styles.tableWrapper}>
                <Table
                    sort={sortering}
                    onSortChange={(nøkkel?: string) => {
                        if (nøkkel) {
                            settOgLagreSortering(nøkkel as Sorteringsnøkkel);
                            setPage(1, { replace: true });
                        }
                    }}
                >
                    <Table.Header>
                        <Table.Row>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.OPPRETTET_TIDSPUNKT} sortable>
                                Reg. dato
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.OPPGAVETYPE} sortable>
                                Oppgavetype
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.BEHANDLINGSTEMA} sortable>
                                Gjelder
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.BEHANDLINGSTYPE} sortable>
                                Behandlingstype
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.FRIST_FERDIGSTILLELSE} sortable>
                                Frist
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.PRIORITET} sortable>
                                Prioritet
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.BESKRIVELSE} sortable>
                                Beskrivelse
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.IDENT} sortable>
                                Bruker
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.TILDELT_ENHETSNR} sortable>
                                Enhet
                            </Table.ColumnHeader>
                            <Table.ColumnHeader sortKey={Sorteringsnøkkel.TILORDNET_RESSURS} sortable>
                                Saksbehandler
                            </Table.ColumnHeader>
                            <Table.ColumnHeader>Handlinger</Table.ColumnHeader>
                        </Table.Row>
                    </Table.Header>
                    <Table.Body>
                        {oppgaverPåDenneSiden.map(oppgave => (
                            <Table.Row key={oppgave.id}>
                                <Table.DataCell>
                                    <Tooltip
                                        content={isoStringTilFormatertString({
                                            isoString: oppgave.opprettetTidspunkt,
                                            tilFormat: Datoformat.DATO_TID,
                                        })}
                                    >
                                        <BodyLong>
                                            {isoStringTilFormatertString({
                                                isoString: oppgave.opprettetTidspunkt,
                                                tilFormat: Datoformat.DATO_FORKORTTET,
                                                defaultString: 'Ukjent',
                                            })}
                                        </BodyLong>
                                    </Tooltip>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <Tooltip content={oppgave.oppgavetype || 'Ukjent'}>
                                        <BodyLong>{hentOppgavetypenavn(oppgave)}</BodyLong>
                                    </Tooltip>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <Tooltip content={oppgave.behandlingstema || 'Ikke satt'}>
                                        <BodyLong>{hentBehandlingstemanavn(oppgave)}</BodyLong>
                                    </Tooltip>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <BodyLong>{hentBehandlingstypenavn(oppgave)}</BodyLong>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <BodyLong>
                                        {isoStringTilFormatertString({
                                            isoString: oppgave.fristFerdigstillelse,
                                            tilFormat: Datoformat.DATO_FORKORTTET,
                                            defaultString: 'Ukjent',
                                        })}
                                    </BodyLong>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <BodyLong>{hentPrioritetsnavn(oppgave)}</BodyLong>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <Tooltip content={oppgave.beskrivelse} className={Styles.tooltip}>
                                        <BodyLong className={Styles.beskrivelse}>{oppgave.beskrivelse}</BodyLong>
                                    </Tooltip>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <BodyLong>{hentFolkeregisterident(oppgave) || 'Ukjent'}</BodyLong>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <BodyLong>{hentEnhetsnavn(oppgave)}</BodyLong>
                                </Table.DataCell>
                                <Table.DataCell>
                                    <OppgavelisteSaksbehandler oppgave={oppgave} />
                                </Table.DataCell>
                                <Table.DataCell>
                                    <OppgaveDirektelenke oppgave={oppgave} />
                                </Table.DataCell>
                            </Table.Row>
                        ))}
                    </Table.Body>
                </Table>
            </Box>
            {oppgaver.status === RessursStatus.SUKSESS && oppgaver.data.oppgaver.length === 0 && (
                <Box marginBlock={'space-16 space-0'}>
                    <LocalAlert status={'warning'}>
                        <LocalAlert.Header>
                            <LocalAlert.Title>Ingen oppgaver</LocalAlert.Title>
                        </LocalAlert.Header>
                    </LocalAlert>
                </Box>
            )}
            {(oppgaver.status === RessursStatus.FEILET ||
                oppgaver.status === RessursStatus.FUNKSJONELL_FEIL ||
                oppgaver.status === RessursStatus.IKKE_TILGANG) && (
                <Box marginBlock={'space-16 space-0'}>
                    <LocalAlert status={'error'}>
                        <LocalAlert.Header>
                            <LocalAlert.Title>{oppgaver.frontendFeilmelding}</LocalAlert.Title>
                        </LocalAlert.Header>
                    </LocalAlert>
                </Box>
            )}
            {oppgaver.status === RessursStatus.HENTER && (
                <Box marginBlock={'space-16 space-0'}>
                    <HStack justify={'center'} align={'center'} paddingBlock={'space-32'} gap={'space-8'}>
                        <Loader size={'small'} />
                        <BodyShort>Laster oppgaver...</BodyShort>
                    </HStack>
                </Box>
            )}
        </Box>
    );
}

import { BodyLong, LocalAlert, Table, VStack } from '@navikt/ds-react';
import type { ManglendeFinnmarkSvalbardMerking } from '@typer/ManglendeFinnmarkSvalbardMerking';
import { isoDatoPeriodeTilFormatertString } from '@utils/dato';

interface Props {
    manglendeSvalbardmerking: ManglendeFinnmarkSvalbardMerking[];
}

export function ManglendeSvalbardmerkingVarsel({ manglendeSvalbardmerking }: Props) {
    const skalViseVarsel = manglendeSvalbardmerking.length > 0;

    if (!skalViseVarsel) {
        return null;
    }

    return (
        <LocalAlert status={'warning'}>
            <LocalAlert.Header>
                <LocalAlert.Title as={'h3'}>Bosatt på Svalbard</LocalAlert.Title>
            </LocalAlert.Header>
            <LocalAlert.Content>
                <VStack gap={'space-8'}>
                    <BodyLong>
                        Personer i behandlingen har oppholdsadresse på Svalbard i en periode hvor «Bosatt på Svalbard»
                        ikke er lagt til i "Bosatt i riket"-vilkåret. Dette gjelder:
                    </BodyLong>
                    <Table size={'small'} style={{ width: '20rem' }}>
                        <Table.Header>
                            <Table.Row>
                                <Table.HeaderCell scope={'col'}>Person</Table.HeaderCell>
                                <Table.HeaderCell scope={'col'}>Periode</Table.HeaderCell>
                            </Table.Row>
                        </Table.Header>
                        <Table.Body>
                            {manglendeSvalbardmerking.map(manglendeSvalbardmerking => {
                                return manglendeSvalbardmerking.manglendeFinnmarkSvalbardMerkingPerioder.map(
                                    (manglendeSvalbardmerkingPeriode, i) => {
                                        return (
                                            <Table.Row key={i + manglendeSvalbardmerking.ident} shadeOnHover={false}>
                                                <Table.DataCell>{manglendeSvalbardmerking.ident}</Table.DataCell>
                                                <Table.DataCell>
                                                    {isoDatoPeriodeTilFormatertString({
                                                        fom: manglendeSvalbardmerkingPeriode.fom,
                                                        tom: manglendeSvalbardmerkingPeriode.tom,
                                                    })}
                                                </Table.DataCell>
                                            </Table.Row>
                                        );
                                    }
                                );
                            })}
                        </Table.Body>
                    </Table>
                </VStack>
            </LocalAlert.Content>
        </LocalAlert>
    );
}

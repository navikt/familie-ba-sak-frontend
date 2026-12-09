import { Box, Heading, Table } from '@navikt/ds-react';
import type { IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';
import { EndretUtbetalingAndelProvider } from './EndretUtbetalingAndelContext';
import { EndretUtbetalingAndelRad } from './EndretUtbetalingAndelRad';

interface IEndretUtbetalingAndelTabellProps {
    endretUtbetalingAndeler: IRestEndretUtbetalingAndel[];
}

const EndretUtbetalingAndelTabell = ({ endretUtbetalingAndeler }: IEndretUtbetalingAndelTabellProps) => (
    <Box marginBlock={'space-96 space-0'}>
        <Heading spacing size="medium" level="3">
            Endrede utbetalingsperioder
        </Heading>
        <Table>
            <Table.Header>
                <Table.Row>
                    <Table.HeaderCell scope="col">Person</Table.HeaderCell>
                    <Table.HeaderCell scope="col">Periode</Table.HeaderCell>
                    <Table.HeaderCell scope="col">Årsak</Table.HeaderCell>
                    <Table.HeaderCell scope="col">Utbetales</Table.HeaderCell>
                    <Table.HeaderCell scope="col" />
                </Table.Row>
            </Table.Header>
            <Table.Body>
                {endretUtbetalingAndeler.map(endretUtbetalingAndel => (
                    <EndretUtbetalingAndelProvider endretUtbetalingAndel={endretUtbetalingAndel}>
                        <EndretUtbetalingAndelRad key={endretUtbetalingAndel.id} />
                    </EndretUtbetalingAndelProvider>
                ))}
            </Table.Body>
        </Table>
    </Box>
);

export default EndretUtbetalingAndelTabell;

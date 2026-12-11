import type { IRestEndretUtbetalingAndel } from '@typer/utbetalingAndel';

export function lagEndretUtbetalingAndel(
    endretUtbetalingAndel?: Partial<IRestEndretUtbetalingAndel>
): IRestEndretUtbetalingAndel {
    return {
        id: 1,
        personIdenter: [],
        ...endretUtbetalingAndel,
    };
}

export * as EndretUtbetalingAndelTestdata from './endretUtbetalingAndelTestdata';

import { useBehandling } from '@hooks/useBehandling';
import { useFagsakId } from '@hooks/useFagsakId';
import { ChevronLeftIcon, ChevronRightIcon } from '@navikt/aksel-icons';
import { BodyShort, Box, Button, CopyButton, HStack, Stack, VStack } from '@navikt/ds-react';
import { formaterIdent } from '@utils/formatter';
import classNames from 'classnames';
import type { MouseEvent } from 'react';
import { Activity, addTransitionType, startTransition, ViewTransition } from 'react';
import { NavLink } from 'react-router';
import { erSidenAktiv, finnSiderForBehandling } from '../Sider/sider';
import { VENSTREMENY_KNAPP, VENSTREMENY_KNAPP_TRANSITION, VENSTREMENY_TOGGLE } from '../transitions';
import { useVenstremeny } from './useVenstremeny';
import Styles from './Venstremeny.module.css';

export function Venstremeny() {
    const fagsakId = useFagsakId();
    const behandling = useBehandling();

    const [erÅpen, settErÅpen] = useVenstremeny();

    const sider = finnSiderForBehandling(behandling);

    function stansNavigeringDersomSidenIkkeErAktiv(event: MouseEvent, sidenErAktiv: boolean) {
        if (!sidenErAktiv) {
            event.preventDefault();
        }
    }

    const icon = erÅpen ? (
        <ChevronLeftIcon aria-label={'Vis venstremeny'} />
    ) : (
        <ChevronRightIcon aria-label={'Skjul venstremeny'} />
    );

    return (
        <Stack direction={'row-reverse'}>
            <ViewTransition name={VENSTREMENY_KNAPP} default={VENSTREMENY_KNAPP_TRANSITION}>
                <Button
                    title={erÅpen ? 'Skjul venstremeny' : 'Vis venstremeny'}
                    aria-label={erÅpen ? 'Skjul venstremeny' : 'Vis venstremeny'}
                    className={Styles.knapp}
                    variant={'secondary'}
                    size={'small'}
                    icon={icon}
                    onMouseDown={e => e.preventDefault()}
                    onClick={() =>
                        startTransition(() => {
                            addTransitionType(VENSTREMENY_TOGGLE);
                            settErÅpen(prev => !prev);
                        })
                    }
                />
            </ViewTransition>
            <Activity mode={erÅpen ? 'visible' : 'hidden'}>
                <Box as={'nav'} width={'clamp(14rem, 15vw, 25rem)'}>
                    {sider.map((side, index) => {
                        const tilPath = `/fagsak/${fagsakId}/${behandling.behandlingId}/${side.href}`;
                        const undersider = side.undersider ? side.undersider(behandling) : [];
                        const sidenErAktiv = erSidenAktiv(side, behandling);
                        return (
                            <VStack key={side.id}>
                                <NavLink
                                    to={tilPath}
                                    className={({ isActive }) =>
                                        classNames(Styles.menylenke, {
                                            [Styles.active]: isActive,
                                            [Styles.lenkeAktiv]: sidenErAktiv,
                                            [Styles.lenkeInaktiv]: !sidenErAktiv,
                                        })
                                    }
                                    onClick={event => stansNavigeringDersomSidenIkkeErAktiv(event, sidenErAktiv)}
                                    draggable={false}
                                >
                                    {`${index + 1}. ${side.navn}`}
                                </NavLink>
                                {undersider.map(underside => {
                                    const antallAksjonspunkter = underside.antallAksjonspunkter();
                                    return (
                                        <NavLink
                                            key={`${side.id}_${underside.hash}`}
                                            to={`${tilPath}#${underside.hash}`}
                                            className={({ isActive }) =>
                                                classNames(Styles.undersidelenke, {
                                                    [Styles.active]: isActive,
                                                    [Styles.lenkeAktiv]: sidenErAktiv,
                                                    [Styles.lenkeInaktiv]: !sidenErAktiv,
                                                })
                                            }
                                            onClick={event =>
                                                stansNavigeringDersomSidenIkkeErAktiv(event, sidenErAktiv)
                                            }
                                            draggable={false}
                                        >
                                            <HStack align={'center'} gap={'space-8'} wrap={false}>
                                                {antallAksjonspunkter > 0 ? (
                                                    <span className={Styles.undersideSirkel}>
                                                        {antallAksjonspunkter}
                                                    </span>
                                                ) : (
                                                    <Box padding={'space-12'} />
                                                )}
                                                <VStack>
                                                    <BodyShort size={'small'}>{underside.navn}</BodyShort>
                                                    {underside.ident && !underside.skjermesForBruker && (
                                                        <HStack align={'center'}>
                                                            <BodyShort size={'small'} className={Styles.ident}>
                                                                {formaterIdent(underside.ident)}
                                                            </BodyShort>
                                                            <CopyButton copyText={underside.ident} size={'xsmall'} />
                                                        </HStack>
                                                    )}
                                                </VStack>
                                            </HStack>
                                        </NavLink>
                                    );
                                })}
                            </VStack>
                        );
                    })}
                </Box>
            </Activity>
        </Stack>
    );
}

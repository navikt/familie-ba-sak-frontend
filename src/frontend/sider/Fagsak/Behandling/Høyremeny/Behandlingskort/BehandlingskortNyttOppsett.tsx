import { useBehandling } from '@hooks/useBehandling';
import { useFagsak } from '@hooks/useFagsak';
import { BodyLong, Box, Heading, HGrid, HStack, Tag, VStack } from '@navikt/ds-react';
import { TextNeutral } from '@navikt/ds-tokens/dist/tokens';
import { useVedtak } from '@sider/Fagsak/Behandling/VedtakContext';
import {
    behandlingsresultater,
    behandlingsstatuser,
    behandlingstyper,
    behandlingÅrsak,
    type IBehandling,
} from '@typer/behandling';
import { behandlingKategori, behandlingUnderkategori } from '@typer/behandlingstema';
import { Datoformat, isoStringTilFormatertString } from '@utils/dato';

import { hentResultatfarge, hentResultatfargeTekst } from './Behandlingskort';
import Styles from './BehandlingskortNyttOppsett.module.css';

/** Sakstype og årsak, vist som tagger under tittelen */
function utledTagger(behandling: IBehandling): string[] {
    return [
        behandling.kategori && behandlingKategori[behandling.kategori],
        behandling.underkategori && behandlingUnderkategori[behandling.underkategori],
        behandlingÅrsak[behandling.årsak],
    ].filter((tagg): tagg is string => !!tagg);
}

interface RadProps {
    label: string;
    tekst: string;
    tekstHover?: string;
    tekstFarge?: string;
}

function Rad({ label, tekst, tekstHover, tekstFarge }: RadProps) {
    return (
        // To like kolonner som i Figma. På smale skjermer får etiketten minst plass til «Behandlingsstatus».
        <HGrid columns={'minmax(8.25rem, 1fr) 1fr'} align={'center'}>
            <Box paddingInline={'space-0 space-8'}>
                <BodyLong size={'small'}>{label}</BodyLong>
            </Box>
            <BodyLong
                size={'small'}
                weight={'semibold'}
                style={{ color: tekstFarge ?? TextNeutral }}
                title={tekstHover}
            >
                {tekst}
            </BodyLong>
        </HGrid>
    );
}

/** Behandlingskortet i høyremenyen i konsept 2 og 3 */
export function BehandlingskortNyttOppsett() {
    const fagsak = useFagsak();
    const behandling = useBehandling();
    const vedtak = useVedtak();

    const behandlinger = fagsak.behandlinger;
    const antallBehandlinger = behandlinger.length;
    const behandlingIndex = behandlinger.findIndex(b => b.behandlingId === behandling.behandlingId) + 1;

    return (
        <Box
            borderColor={hentResultatfarge(behandling.resultat)}
            borderWidth="1 1 1 4"
            borderRadius="8"
            className={Styles.kort}
        >
            <Box borderWidth="0 0 1 0" borderColor="neutral-subtle">
                <VStack gap="space-8" className={Styles.hode}>
                    <Heading size={'small'} level={'2'}>
                        {`${behandlingstyper[behandling.type].navn} (${behandlingIndex}/${antallBehandlinger})`}
                    </Heading>
                    <HStack gap={'space-8'}>
                        {utledTagger(behandling).map(tagg => (
                            <Tag key={tagg} variant={'moderate'} data-color={'neutral'} size={'small'}>
                                {tagg}
                            </Tag>
                        ))}
                    </HStack>
                </VStack>
            </Box>
            <VStack marginBlock="space-20 space-0" className={Styles.rader}>
                <Rad label="Behandlingsstatus" tekst={behandlingsstatuser[behandling.status]} />
                <Rad
                    label="Resultat"
                    tekst={behandlingsresultater[behandling.resultat]}
                    tekstFarge={hentResultatfargeTekst(behandling.resultat)}
                />
                <VStack gap="space-4">
                    {behandling.søknadMottattDato && (
                        <Rad
                            label="Søknad mottatt"
                            tekst={isoStringTilFormatertString({
                                isoString: behandling.søknadMottattDato,
                                tilFormat: Datoformat.DATO,
                            })}
                        />
                    )}
                    <Rad
                        label="Opprettet"
                        tekst={isoStringTilFormatertString({
                            isoString: behandling.opprettetTidspunkt,
                            tilFormat: Datoformat.DATO,
                        })}
                    />
                    <Rad
                        label="Vedtaksdato"
                        tekst={isoStringTilFormatertString({
                            isoString: vedtak?.vedtaksdato,
                            tilFormat: Datoformat.DATO,
                            defaultString: 'Ikke satt',
                        })}
                    />
                </VStack>
                <Rad
                    label="Enhet"
                    tekst={behandling.arbeidsfordelingPåBehandling.behandlendeEnhetId}
                    tekstHover={behandling.arbeidsfordelingPåBehandling.behandlendeEnhetNavn}
                />
            </VStack>
        </Box>
    );
}

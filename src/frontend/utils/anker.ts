/** Ankeret i `location.hash`, uten `#`. Ankere med æøå (f.eks. vilkårtyper) ligger URL-kodet i hashen. */
export function ankerFraHash(hash: string) {
    const anker = hash.replace(/^#/, '');
    try {
        return decodeURIComponent(anker);
    } catch {
        return anker;
    }
}

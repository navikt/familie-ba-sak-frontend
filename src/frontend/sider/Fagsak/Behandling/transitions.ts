import type { ViewTransitionClass } from 'react';

import Styles from './Behandling.module.css';

export const VENSTRE_KOLONNE = 'venstre-kolonne';
export const MIDTRE_KOLONNE = 'midtre-kolonne';
export const HØYRE_KOLONNE = 'hoyre-kolonne';
export const VENSTREMENY_KNAPP = 'venstremeny-knapp';
export const HØYREMENY_KNAPP = 'hoyremeny-knapp';

export const VENSTREMENY_TOGGLE = 'venstremeny-toggle';
export const HØYREMENY_TOGGLE = 'hoyremeny-toggle';

const MENY_TOGGLE = Styles.menyToggle;
const MENYKNAPP_TOGGLE = Styles.menyknappToggle;

export const VENSTREMENY_TRANSITION: ViewTransitionClass = {
    [VENSTREMENY_TOGGLE]: MENY_TOGGLE,
    default: 'none',
};

export const HØYREMENY_TRANSITION: ViewTransitionClass = {
    [HØYREMENY_TOGGLE]: MENY_TOGGLE,
    default: 'none',
};

export const MENY_TRANSITION: ViewTransitionClass = {
    [VENSTREMENY_TOGGLE]: MENY_TOGGLE,
    [HØYREMENY_TOGGLE]: MENY_TOGGLE,
    default: 'none',
};

export const VENSTREMENY_KNAPP_TRANSITION: ViewTransitionClass = {
    [VENSTREMENY_TOGGLE]: MENYKNAPP_TOGGLE,
    default: 'none',
};

export const HØYREMENY_KNAPP_TRANSITION: ViewTransitionClass = {
    [HØYREMENY_TOGGLE]: MENYKNAPP_TOGGLE,
    default: 'none',
};

'use client';

import dynamic from 'next/dynamic';

/**
 * DomesticViolenceStory's client components, loaded only on its own page. All five cause pages share one
 * route, so imported directly these would ship on every cause page; here they are one chunk that
 * the page asks for when it renders them. Still server-rendered: the HTML is complete without
 * JavaScript, and the chunk is preloaded with the page.
 */
const parts = () => import('./domestic-violence.parts');

export const FillRing = dynamic(() => parts().then((m) => m.FillRing));
export const FormsOfAbuse = dynamic(() => parts().then((m) => m.FormsOfAbuse));
export const HighlightOnEnter = dynamic(() => parts().then((m) => m.HighlightOnEnter));
export const OneInThree = dynamic(() => parts().then((m) => m.OneInThree));
export const OpeningLines = dynamic(() => parts().then((m) => m.OpeningLines));
export const ShelterOutline = dynamic(() => parts().then((m) => m.ShelterOutline));

'use client';

import dynamic from 'next/dynamic';

/**
 * TraffickingStory's client components, loaded only on its own page. All five cause pages share one
 * route, so imported directly these would ship on every cause page; here they are one chunk that
 * the page asks for when it renders them. Still server-rendered: the HTML is complete without
 * JavaScript, and the chunk is preloaded with the page.
 */
const parts = () => import('./trafficking.parts');

export const ConvictionGrid = dynamic(() => parts().then((m) => m.ConvictionGrid));
export const HighlightOnEnter = dynamic(() => parts().then((m) => m.HighlightOnEnter));
export const NetworkDraw = dynamic(() => parts().then((m) => m.NetworkDraw));
export const OpenPetals = dynamic(() => parts().then((m) => m.OpenPetals));
export const TrapSentence = dynamic(() => parts().then((m) => m.TrapSentence));
export const WhyPoints = dynamic(() => parts().then((m) => m.WhyPoints));

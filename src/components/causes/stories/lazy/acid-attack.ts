'use client';

import dynamic from 'next/dynamic';

/**
 * AcidAttackStory's client components, loaded only on its own page. All five cause pages share one
 * route, so imported directly these would ship on every cause page; here they are one chunk that
 * the page asks for when it renders them. Still server-rendered: the HTML is complete without
 * JavaScript, and the chunk is preloaded with the page.
 */
const parts = () => import('./acid-attack.parts');

export const ConvictionGrid = dynamic(() => parts().then((m) => m.ConvictionGrid));
export const HighlightOnEnter = dynamic(() => parts().then((m) => m.HighlightOnEnter));
export const JoiningPetals = dynamic(() => parts().then((m) => m.JoiningPetals));
export const RecoveryLine = dynamic(() => parts().then((m) => m.RecoveryLine));

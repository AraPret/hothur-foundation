'use client';

import dynamic from 'next/dynamic';

/**
 * ChildMarriageStory's client components, loaded only on its own page. All five cause pages share one
 * route, so imported directly these would ship on every cause page; here they are one chunk that
 * the page asks for when it renders them. Still server-rendered: the HTML is complete without
 * JavaScript, and the chunk is preloaded with the page.
 */
const parts = () => import('./child-marriage.parts');

export const AgeLine = dynamic(() => parts().then((m) => m.AgeLine));
export const ChildhoodPetals = dynamic(() => parts().then((m) => m.ChildhoodPetals));
export const ConvictionGrid = dynamic(() => parts().then((m) => m.ConvictionGrid));
export const FractionCircle = dynamic(() => parts().then((m) => m.FractionCircle));
export const HighlightOnEnter = dynamic(() => parts().then((m) => m.HighlightOnEnter));
export const PatternBreak = dynamic(() => parts().then((m) => m.PatternBreak));

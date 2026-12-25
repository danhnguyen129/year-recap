import json from './video.json';
export type Video = {style: 'showcase' | 'review' | 'social'; format: '16:9' | '9:16' | '1:1'; lang: string; handle: string; name: string; confirmed: boolean; sample: boolean; series: {id: string; label: string}[]; scenes: ({type: string; seconds: number} & Record<string, unknown>)[]};
export const video = json as unknown as Video;

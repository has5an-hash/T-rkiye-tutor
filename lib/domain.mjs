export const languages = ['Turkish','English','German','French'];
export const levels = ['A1','A2','B1','B2','C1','C2'];
export const stages = ['new','contacted','trial','enrolled'];
export function validateLead(input) {
 const name = typeof input.name === 'string' ? input.name.trim() : '';
 if (!name || name.length > 100 || !languages.includes(input.language) || !levels.includes(input.level)) throw new Error('Invalid learner details');
 return {name,language:input.language,level:input.level};
}
export function canAdvance(from,to) {
 return stages.includes(from) && stages.indexOf(to) === stages.indexOf(from)+1;
}
export function summarize(leads) {
 return Object.fromEntries(stages.map(stage=>[stage,leads.filter(lead=>lead.status===stage).length]));
}
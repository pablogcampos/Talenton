// Transport-only identifiers: the same DNI can exist in separate companies.
// Persisted identifiers and historical relationships are never changed.
export const candidateKey=(company:string,id:string)=>id?'uc.'+encodeURIComponent(company).replaceAll('.','%2E')+'.'+encodeURIComponent(id).replaceAll('.','%2E'):id;
export function readCandidateKey(value:string){
 const match=value.match(/^uc\.([^.]+)\.(.+)$/);
 return match?{company:decodeURIComponent(match[1]),id:decodeURIComponent(match[2])}:null;
}

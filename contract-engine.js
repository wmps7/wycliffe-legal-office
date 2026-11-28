const contractTools=(()=>{const stages=['Draft','Internal review','Negotiation','Awaiting approval','Executed','Closed'];
const clauses=[
['Parties and capacity','parties|between|counterparty','Identify each party, legal status, registration or identification reference, address and authorised signatory.'],
['Scope and deliverables','scope|deliverable|services|goods|specification','Define the work, goods, acceptance criteria, exclusions and delivery milestones.'],
['Price and payment','payment|price|fees|consideration|invoice','Specify the amount, currency, payment schedule, invoice requirements and treatment of applicable taxes.'],
['Duration and renewal','term|duration|effective date|renewal|expiry','Record effective date, duration, renewal conditions and notice requirements.'],
['Performance and acceptance','acceptance|inspection|performance|service level','State measurable performance standards, inspection or acceptance procedures and remedies for defects.'],
['Confidentiality','confidential|non-disclosure|disclosure','Define confidential information, permitted use, exceptions, recipients and duration.'],
['Data protection','personal data|data protection|privacy|processor','Identify personal data handling, responsibilities and safeguards if relevant.'],
['Intellectual property','intellectual property|copyright|ownership|licen[cs]e','Specify ownership of existing and newly created materials, permitted use and licences.'],
['Liability and indemnity','liability|indemnif|damages|losses','Assess allocation of risk, exclusions, indemnities, caps and exceptions.'],
['Termination','terminat|cancellat|breach|default','Identify termination triggers, cure periods, notices and consequences.'],
['Dispute resolution','dispute|arbitrat|mediat|jurisdiction|court','Confirm escalation, forum, governing law and any agreed resolution process.'],
['Governing law','governing law|laws of|applicable law','Expressly verify the governing law and any mandatory jurisdictional rules.'],
['Force majeure','force majeure|events beyond|unforeseen','Determine covered events, notice, mitigation and suspension or termination consequences.'],
['Notices','notices|notice|address for service','Specify permitted delivery methods, addresses and when notices take effect.'],
['Assignment and subcontracting','assignment|assign|subcontract','Assess transfer restrictions and authorisation for subcontracting.'],
['Variation and entire agreement','variation|amendment|entire agreement','Identify amendment procedure, document precedence and written approval requirements.'],
['Execution','signature|signed|executed|witness','Check signatory authority, execution formalities and required witnessing.'],
['Security and repayment','security|collateral|repayment|interest','Specify repayment terms, rate, security, enforcement and independent verification where applicable.'],
['Employment terms','salary|remuneration|working hours|leave|probation','Confirm employment particulars, pay, working time, leave and applicable mandatory rules.'],
['Property and condition','premises|property|landlord|tenant|condition','Identify the premises, permitted use, condition, repair responsibilities and handover.']
];
const common=[0,1,2,3,9,10,11,13,15,16],templates={
 'Commercial services agreement':[...common,4,5,6,7,8,12,14],
 'Supply and purchase agreement':[...common,4,8,12,14],
 'Employment agreement':[0,1,2,3,5,9,10,11,13,16,18],
 'Commercial lease':[0,2,3,9,10,11,13,15,16,19],
 'Loan agreement':[0,2,3,8,9,10,11,13,15,16,17],
 'Construction works agreement':[...common,4,8,12,14],
 'Confidentiality agreement':[0,3,5,6,7,9,10,11,13,16],
 'Consultancy agreement':[...common,4,5,7,8,14],
 'Share purchase agreement':[...common,5,8,12,14],
 'Partnership agreement':[...common,5,7,8,12,14],
 'Distribution agreement':[...common,4,5,8,12,14],
 'Settlement agreement':[0,1,2,3,5,8,10,11,13,15,16],
 'Land sale agreement':[...common,4,8,12,19],
 'Mortgage or security agreement':[0,2,3,8,9,10,11,13,15,16,17,19]
};
const reviewRules=(type,text)=>{let indices=[...new Set(templates[type]||common)],parts=String(text).split(/\n+|(?<=[.!?])\s+/).filter(x=>x.trim());let rows=indices.map(i=>{let [name,pattern,hint]=clauses[i],re=new RegExp(pattern,'i'),excerpt=parts.find(x=>re.test(x));return {name,found:!!excerpt,excerpt:excerpt?.slice(0,400)||'',hint}});let flags=[];if(/\[[^\]]+\]|\bTBD\b|\bTO BE AGREED\b/i.test(text))flags.push('Unresolved placeholder or term detected.');let dateMatches=[...new Set(text.match(/\b\d{4}-\d{2}-\d{2}\b/g)||[])];if(dateMatches.length>1)flags.push('Multiple explicit dates found: '+dateMatches.slice(0,12).join(', ')+'. Reconcile them manually.');let amountMatches=[...new Set(text.match(/\b(?:TZS|USD|EUR|GBP)\s*[\d,]+(?:\.\d+)?\b/gi)||[])];if(amountMatches.length>1)flags.push('Multiple currency amounts found: '+amountMatches.slice(0,12).join(', ')+'. Confirm their purpose and consistency.');return {rows,flags}}
function draft(type,fields,selected,library=[]){let title=type.toUpperCase(),lines=[title,'DRAFT FOR PROFESSIONAL REVIEW','Date: '+(fields.date||'[effective date to be verified]'),'Parties: '+(fields.a||'[Party A]')+' and '+(fields.b||'[Party B]'),'Reference: '+(fields.reference||'[reference]'),''];let i=1;let actual={0:'Record the parties and their verified authority: '+(fields.a||'[Party A]')+'; '+(fields.b||'[Party B]')+'.',1:fields.scope,2:fields.price,3:fields.duration,11:fields.law,10:fields.dispute};for(let ix of selected){let c=clauses[ix];if(!c)continue;let custom=library.find(x=>x.clause===c[0]&&x.text);let body=actual[ix]?.trim()||custom?.text||'[Complete agreed terms: '+c[2]+']';lines.push(i+'. '+c[0].toUpperCase(),body,'');i++}lines.push('SIGNATURES FOR REVIEW','Party A: __________________________  Date: __________','Party B: __________________________  Date: __________','[Verify authority, formalities and applicable law before execution.]');return lines.join('\n')}
function diff(a,b){let x=a.split(/\n+/).map(s=>s.trim()).filter(Boolean),y=b.split(/\n+/).map(s=>s.trim()).filter(Boolean);if(x.length*y.length>1000000)throw Error('Compare at most 1,000 combined paragraphs per operation.');let dp=Array.from({length:x.length+1},()=>new Uint32Array(y.length+1));for(let i=x.length-1;i>=0;i--)for(let j=y.length-1;j>=0;j--)dp[i][j]=x[i]===y[j]?1+dp[i+1][j+1]:Math.max(dp[i+1][j],dp[i][j+1]);let out=[],i=0,j=0;while(i<x.length||j<y.length){if(i<x.length&&j<y.length&&x[i]===y[j]){out.push(['Unchanged',x[i]]);i++;j++}else if(j<y.length&&(i===x.length||dp[i][j+1]>=dp[i+1][j]))out.push(['Added',y[j++]]);else out.push(['Removed',x[i++]])}return out}

return {templates,clauses,draft,reviewRules,diff};})();

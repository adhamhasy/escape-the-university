const mix=a=>{a=[...a];for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mc=s=>{const[q,...o]=s.split('|');return{t:'m',q,a:o[0],o}};

const GAIT=[
'One gait cycle (stride) runs from…|Initial contact of one foot to the next initial contact of the same foot|Initial contact of one foot to initial contact of the other|Toe off to mid swing|Heel rise to toe off',
'Initial contact of one foot to initial contact of the opposite foot is called a…|Step|Stride|Gait cycle|Swing phase',
'About how much of the gait cycle is stance phase?|60%|40%|25%|90%',
'During double limb support…|Both feet are on the ground|Both feet are off the ground|Only one foot is on the ground|Both legs are swinging',
'Cadence means…|Steps per minute|Distance per stride|Width between the feet|Time spent in swing',
'Loading response ends when…|The opposite foot leaves the ground|The opposite foot contacts the ground|The same foot leaves the ground|The tibia of the swing leg is vertical',
'Terminal stance ends at…|Opposite foot initial contact|Opposite foot toe off|Same foot initial contact|Same foot mid swing',
'Mid stance ends when…|The heel rises|The toes leave the ground|The heel strikes|The knee reaches peak swing flexion'];
const GRF=[
'The force applied by the ground to the foot is the…|Ground reaction force|Foot force|Joint torque|Muscle force',
'Foot force and ground reaction force are equal and opposite. Which law is this?|Newton’s third law|Newton’s first law|Newton’s second law|Hooke’s law',
'How many orthogonal components does the GRF have?|3|2|4|6',
'The sagittal plane GRF vector combines…|Vertical and anterior/posterior forces|Vertical and medial/lateral forces|Medial/lateral and anterior/posterior forces|Only the vertical force',
'The frontal plane GRF vector combines…|Vertical and medial/lateral forces|Vertical and anterior/posterior forces|Medial/lateral and anterior/posterior forces|Only the shear forces',
'The single point where the GRF vector originates is the…|Centre of pressure|Centre of mass|Base of support|Joint centre'];
const MOM=[
'Torque equals…|Force × lever arm|Force ÷ lever arm|Mass × velocity|Force + lever arm',
'If the GRF vector passes through a joint centre, its external moment there is…|Zero|Maximal|Doubled|Always a flexor moment',
'External moments are mainly resisted by…|Internal moments from muscles and tissues|The centre of pressure|Cadence|The base of support',
'Internal moments are designated by…|The predominant muscle group presumed active|The colour of the GRF vector|Walking speed|The side of the foot in contact',
'In concentric activation the joint moves…|In the direction of the muscle’s action|Opposite to the muscle’s action|Not at all|Only passively',
'In eccentric activation the joint moves…|Opposite to the muscle’s action|In the direction of the muscle’s action|Not at all|Only passively',
'Which can create passive internal torque?|Capsule, tendons and ligaments|A force plate|Cadence|EMG electrodes',
'Net internal joint torque attempts to account for…|Agonist–antagonist coactivation|Only passive tissues|Only gravity|Only ground friction',
'What is needed to be certain a specific muscle is active?|Intramuscular EMG|A force plate alone|Video alone|A goniometer',
'Inverse dynamics is used to calculate…|Net joint torques and reaction forces|Only walking speed|Muscle fibre type|Bone density',
'A link segment model treats the body as…|A chain of rigid segments|A single point mass|A fluid|A set of elastic springs'];
const SWING=[
'A main goal at the ankle and knee during initial swing is…|Foot clearance|Shock absorption|Weight acceptance|Pushing against the floor',
'Which muscles work eccentrically to slow the leg in terminal swing?|Hamstrings|Vasti|Soleus|Hip flexors',
'Which muscles hold the foot up to clear the floor in swing?|Ankle dorsiflexors|Ankle plantar flexors|Hip adductors|Gluteus maximus'];
const CLIN=[
'Clinical case: the forefoot slaps the floor just after heel contact. Likely weakness?|Ankle dorsiflexors|Ankle plantar flexors|Hip flexors|Hip adductors',
'Clinical case: the pelvis drops on the swing side (Trendelenburg). Which is weak?|Gluteus medius on the stance side|Gluteus medius on the swing side|Quadriceps on the stance side|Dorsiflexors on the swing side',
'Clinical case: the trunk lurches backward at initial contact. Which is it compensating for?|Weak hip extensors|Weak hip flexors|Weak dorsiflexors|Weak plantar flexors',
'Clinical case: weak quadriceps. Leaning the trunk forward helps by moving the GRF…|Anterior to the knee|Posterior to the knee|Posterior to the ankle|Away from the foot',
'Clinical case: a high-stepping (steppage) gait is typical of…|Foot drop|Quadriceps spasticity|Painful knee|Hip adductor spasticity',
'Clinical case: a painful (antalgic) limb usually shows…|Shorter stance time on that limb|Longer stance time on that limb|No swing phase|No change in timing',
'Clinical case: weak plantar flexors mainly reduce…|Push off in late stance|Foot clearance in swing|Hip flexion in swing|Heel contact',
'Clinical case: a scissoring gait is linked to spasticity of the…|Hip adductors|Hip abductors|Ankle dorsiflexors|Hip extensors'];

const N={A:'Anterior',P:'Posterior',PA:'Posterior → Anterior',AP:'Anterior → Posterior',T:'Anterior, then posterior just before opposite foot contact',D:'Dorsiflexion',PF:'Plantar flexion',F:'Flexion',E:'Extension',FE:'Flexion → Extension',TE:'Extension, then flexion just before opposite foot contact',DE:'Decreasing extension'};
const tr=['Flexion throughout','Extension throughout'];
const WM={D:[N.PF,'Inversion','No moment'],PF:[N.D,'Inversion','No moment'],F:[N.E,'Abduction','No moment'],E:[N.F,'Abduction','No moment'],FE:['Extension → Flexion',...tr],TE:[N.FE,tr[0],'No moment'],DE:['Increasing extension','Adduction only','No moment']};
const Q=(q,a,w)=>({t:'m',q,a,o:[a,...w]});
const rows=(ph,list)=>list.split(';').flatMap(r=>{const[j,g,m,mu,w]=r.split(':'),h=`${ph}, ${j} (sagittal plane): `;
const gw=g=='PA'||g=='AP'?[g=='PA'?N.AP:N.PA,'Anterior throughout','Posterior throughout']:g=='T'?[N.PA,'Posterior throughout','Through the joint centre throughout']:[g=='A'?N.P:N.A,N.PA,N.AP];
return[Q(h+'where is the GRF vector?',N[g],gw),Q(h+'what is the external moment?',N[m],WM[m]),Q(h+'what is the muscle activity?',mu,w.split(','))]});

const ORD=(q,items)=>({t:'o',q,items});
const ST=['Initial contact','Loading response','Mid stance','Terminal stance','Pre-swing'],SW=['Initial swing','Mid swing','Terminal swing'];
const SL=(j,m,d)=>({t:'g',q:`Move the force vector so it creates a ${m} moment at the ${j}.`,j,d});
const K=[[600,5],[500,10],[800,4],[700,8],[450,12],[650,6],[750,2]];
const TQ=K.map(([f,c],i)=>{const T=f*c/100,[q,a]=[[`The GRF is ${f} N and its lever arm is ${c} cm. External torque in N·m?`,T],[`A torque of ${T} N·m acts with a ${c} cm lever arm. Force in N?`,f],[`A ${f} N force creates ${T} N·m of torque. Lever arm in cm?`,c]][i%3];return{t:'n',q,a}});
const weave=(a,b)=>{const r=[...a],g=Math.floor(a.length/b.length);b.forEach((x,i)=>r.splice((i+1)*g+i,0,x));return r};

const IC=rows('Initial contact','ankle:P:PF:Dorsiflexors:Plantar flexors,Vasti,Hip flexors;knee:A:E:Vasti:Dorsiflexors,Hip flexors,No activity;hip:A:F:Hip extensors:Hip flexors,Dorsiflexors,No activity');
const LR=rows('Loading response','ankle:P:PF:Dorsiflexors:Plantar flexors,Hip flexors,No activity;knee:P:F:Vasti:Dorsiflexors,Hip flexors,No activity;hip:A:F:Hip extensors:Hip flexors,Dorsiflexors,No activity');
const MS=rows('Mid stance','ankle:A:D:Plantar flexors:Dorsiflexors,Hip flexors,No activity;knee:PA:FE:Vasti during the flexion moment only:Vasti during the extension moment only,Dorsiflexors,Hip flexors;hip:AP:FE:No activity:Hip flexors,Vasti,Dorsiflexors');
const TS=rows('Terminal stance','ankle:A:D:Plantar flexors:Dorsiflexors,Hip extensors,No activity;knee:T:TE:No activity:Vasti,Rectus femoris,Dorsiflexors;hip:P:E:No activity:Hip extensors,Vasti,Dorsiflexors');
const PS=rows('Pre-swing','ankle:A:D:Concentric plantar flexors:Concentric dorsiflexors,Eccentric dorsiflexors,No activity;knee:P:F:Rectus femoris:Dorsiflexors,Hip extensors,No activity;hip:P:DE:Hip flexors:Hip extensors,Dorsiflexors,No activity');

const rooms=[
['Lecture Hall',weave(GAIT.map(mc),[ORD('Tap the stance phases in order.',ST),ORD('Tap the swing phases in order.',SW),ORD('Tap these gait events in order.',['Initial contact','Opposite toe off','Heel rise','Opposite initial contact','Toe off'])])],
['Gait Lab',weave(GRF.map(mc),[SL('ankle','plantar flexion',-1),SL('ankle','dorsiflexion',1)])],
['Physics Wing',weave(MOM.map(mc),[...TQ.slice(0,4),ORD('Inverse dynamics: tap the segments in the order they are usually solved.',['Foot','Shank','Thigh'])])],
['Library',weave([...IC,...LR],[SL('knee','flexion',-1),SL('knee','extension',1)])],
['Research Tower',weave([...MS,...TS,...PS],[SL('hip','flexion',1),TQ[4],TQ[5],SL('hip','extension',-1),TQ[6]])],
['Exit Gate',[...SWING.map(mc),...CLIN.map(mc),ORD('Final lock: tap the whole gait cycle in order.',[...ST,...SW])]]
].flatMap(([f,l])=>l.map(r=>({...r,f})));
const END=rooms.length;

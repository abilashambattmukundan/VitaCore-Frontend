export type BedStatus = "Available" | "Occupied" | "Cleaning" | "Maintenance" | "Reserved";
export interface WardBed { id:string; ward:string; room:string; type:"General"|"Private"|"Critical care"|"Paediatric"; status:BedStatus; patientId?:string; patientName?:string; since?:string; }
export interface AdmissionRecord { id:string; patientId:string; patientName:string; reason:string; ward:string; bedId:string; admittedAt:string; status:"Admitted"|"Discharge pending"; }
export const initialBeds:WardBed[]=[
 {id:"W2-08",ward:"Ward 2",room:"208",type:"General",status:"Occupied",patientId:"VC-1001",patientName:"Alex Morgan",since:"08:40"},
 {id:"W2-09",ward:"Ward 2",room:"208",type:"General",status:"Available"},
 {id:"W2-10",ward:"Ward 2",room:"210",type:"Private",status:"Cleaning"},
 {id:"W1-12",ward:"Ward 1",room:"112",type:"General",status:"Occupied",patientId:"VC-1004",patientName:"Ella Morgan",since:"Yesterday"},
 {id:"W1-13",ward:"Ward 1",room:"112",type:"General",status:"Available"},
 {id:"PC-03",ward:"Paediatric",room:"03",type:"Paediatric",status:"Occupied",patientId:"VC-1002",patientName:"Sophie Morgan",since:"09:10"},
 {id:"PC-04",ward:"Paediatric",room:"04",type:"Paediatric",status:"Reserved"},
 {id:"CC-01",ward:"Critical care",room:"01",type:"Critical care",status:"Maintenance"},
 {id:"CC-02",ward:"Critical care",room:"02",type:"Critical care",status:"Available"},
 {id:"DC-04",ward:"Day care",room:"04",type:"General",status:"Occupied",patientId:"VC-1003",patientName:"Lucas Morgan",since:"08:15"},
 {id:"DC-05",ward:"Day care",room:"05",type:"General",status:"Available"},
 {id:"W3-02",ward:"Ward 3",room:"302",type:"Private",status:"Available"}
];
export const initialAdmissions:AdmissionRecord[]=[
 {id:"ADM-26041",patientId:"VC-1001",patientName:"Alex Morgan",reason:"Observation following review",ward:"Ward 2",bedId:"W2-08",admittedAt:"14 Dec · 08:40",status:"Admitted"},
 {id:"ADM-26042",patientId:"VC-1004",patientName:"Ella Morgan",reason:"Post-procedure observation (sample)",ward:"Ward 1",bedId:"W1-12",admittedAt:"13 Dec · 17:20",status:"Admitted"},
 {id:"ADM-26043",patientId:"VC-1002",patientName:"Sophie Morgan",reason:"Paediatric assessment",ward:"Paediatric",bedId:"PC-03",admittedAt:"14 Dec · 09:10",status:"Admitted"},
 {id:"ADM-26044",patientId:"VC-1003",patientName:"Lucas Morgan",reason:"Day care review",ward:"Day care",bedId:"DC-04",admittedAt:"14 Dec · 08:15",status:"Admitted"}
];
export const wardNames=["Ward 1","Ward 2","Ward 3","Paediatric","Critical care","Day care"];

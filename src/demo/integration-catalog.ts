export type ConnectorState="Not connected"|"Draft"|"Review required"|"Connected";
export type IntegrationConnector={id:string;name:string;domain:string;protocol:string;purpose:string;state:ConnectorState;environment:string;lastSync:string;owner:string;};
export const initialConnectors:IntegrationConnector[]=[
{id:"INT-001",name:"Electronic health record",domain:"Clinical records",protocol:"FHIR R4",purpose:"Patient, encounter, condition and observation exchange",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Clinical IT"},
{id:"INT-002",name:"Hospital information system",domain:"Clinical operations",protocol:"HL7 v2",purpose:"ADT and order/result message exchange",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Integration team"},
{id:"INT-003",name:"Imaging archive",domain:"Radiology",protocol:"DICOMweb",purpose:"Imaging study metadata and secure image retrieval",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Radiology IT"},
{id:"INT-004",name:"Laboratory analyser",domain:"Diagnostics",protocol:"HL7 / Vendor SDK",purpose:"Specimen, analyser and result workflow exchange",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Laboratory IT"},
{id:"INT-005",name:"Medical devices",domain:"Device data",protocol:"Device gateway",purpose:"Approved vital-sign and device observations",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Biomedical engineering"},
{id:"INT-006",name:"National identity provider",domain:"Identity",protocol:"Approved provider API",purpose:"Verified identity assertion handoff",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Identity administrator"},
{id:"INT-007",name:"Insurance partner",domain:"Payer services",protocol:"Payer API / EDI",purpose:"Eligibility, preauthorisation and claims exchange",state:"Not connected",environment:"Not configured",lastSync:"—",owner:"Revenue cycle"}
];
export const mappingFields=[
{source:"Patient.identifier",target:"Patient identifier",required:true},
{source:"Patient.name",target:"Patient display name",required:true},
{source:"Encounter.status",target:"Encounter lifecycle status",required:true},
{source:"Observation.code",target:"Clinical terminology code",required:true},
{source:"Observation.value[x]",target:"Observation value and unit",required:false},
{source:"Organization.identifier",target:"Tenant / facility mapping",required:true}
];

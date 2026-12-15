import { initialLabOrders, labTests } from "../../laboratory/providers/laboratory-provider";
import { initialImagingStudies } from "../../radiology/providers/radiology-provider";

// A read-only service-line projection. Laboratory and Radiology retain workflow ownership.
export const diagnosticServices = [
  { id: "LAB", name: "Laboratory", description: "Specimen collection, testing and result verification", owner: "Laboratory", destination: "Laboratory" },
  { id: "RAD", name: "Radiology", description: "Imaging requests, acquisition and report review", owner: "Radiology", destination: "Radiology" },
  { id: "ECG", name: "Cardiac diagnostics", description: "ECG, echocardiography and cardiac test coordination", owner: "Future service integration", destination: "Laboratory" },
  { id: "PFT", name: "Pulmonary diagnostics", description: "Pulmonary function and respiratory test coordination", owner: "Future service integration", destination: "Laboratory" },
  { id: "END", name: "Endoscopy", description: "Procedure scheduling and report coordination", owner: "Future service integration", destination: "Radiology" },
] as const;
export const diagnosticsSnapshot = {
  laboratoryOrders: initialLabOrders,
  laboratoryCatalogue: labTests,
  imagingStudies: initialImagingStudies,
  serviceDirectory: diagnosticServices,
};
export const getDiagnosticsSummary = () => ({
  laboratory: initialLabOrders.length,
  awaitingLabVerification: initialLabOrders.filter((order) => order.status === "Result ready").length,
  imaging: initialImagingStudies.length,
  awaitingImagingReview: initialImagingStudies.filter((study) => study.status === "Images ready" || study.status === "Report draft").length,
  catalogueTests: labTests.length,
});

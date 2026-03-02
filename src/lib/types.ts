export type NocRecord = {
  noc: string;
  title: string;
  leadStatement: string;
  mainDuties: string[];
  employmentRequirements: string[];
  examples: string[];
  teer: number;
  hierarchy: {
    broad: string;
    major: string;
    subMajor: string;
    minor: string;
  };
  source: {
    datasetName: string;
    version: string;
    fetchedAt: string;
    url: string;
  };
};

export type NocSuggestInput = {
  roleTitle: string;
  jobPosting?: string;
  cvText: string;
};

export type CompareInput = {
  nocCode: string;
  cvText: string;
  bullets?: string[];
  redactionMode?: boolean;
};

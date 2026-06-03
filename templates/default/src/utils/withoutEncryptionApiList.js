const encryptionSkipList = [];

const decryptionSkipList = [
  "Document",
  "PowerBIAccessToken",
  "DownloadFile",
  "ExcelDownload",
];

const commonSkipList = [
  "UploadFileNew",
  "DownloadFile",
  "CalenderBulkUpload",
  "CalenderGet",
  "ExcelDownload",
  "chat",
  "ask",
];

export const withoutEncryptionApiList = [...encryptionSkipList, ...commonSkipList];
export const withoutDecryptionApiList = [...decryptionSkipList, ...commonSkipList];

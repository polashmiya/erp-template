const shouldSkipEncryption = (url, endpointList) => {
  let path = url;
  if (url.includes("?")) {
    path = url.split("?")[0];
  }

  const pathSegments = path.split("/").map(seg => seg.toLowerCase());
  if (pathSegments.includes("promotion")) return true;

  const endpointSet = new Set(endpointList?.map((endpoint) => endpoint.toLowerCase()));

  const endpoint = path.split("/").pop().toLowerCase();

  return endpointSet.has(endpoint);
};

export default shouldSkipEncryption;

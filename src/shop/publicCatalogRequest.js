export function createPublicCatalogRequest(rpcName, rpc, onSettled) {
  return Promise.resolve(rpc(rpcName)).finally(onSettled);
}

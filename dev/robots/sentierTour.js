// Robot du défi « chacun son tour » (kit amerique) : un tour sans chanter, un tour où il chante tout le temps (donc en même
// temps que le harfang), puis à sa place, dans les silences.
export default async (T) => {
  await T.follow('.tour-piste.moi .tour-pas', () => T.hitOn(document.querySelector('.tour-rond.moi')));
};

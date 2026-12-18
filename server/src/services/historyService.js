const ComplaintHistory = require('../models/ComplaintHistory');
exports.log = async ({ complaint, action, previousValue, newValue, performedBy, remarks, internal = false, session }) => {
  const [entry] = await ComplaintHistory.create([{ complaint, action, previousValue, newValue, performedBy, remarks, internal }], { session });
  return entry;
};

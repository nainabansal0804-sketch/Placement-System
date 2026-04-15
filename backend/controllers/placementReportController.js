const PlacementReport = require('../models/PlacementReport');
const Company         = require('../models/Company');

const getCompany = async (userId) => Company.findOne({ userId });

/* Clean incoming body robustly */
const clean = (body) => {
  const n  = (v, d=0)  => (v===''||v===null||v===undefined) ? d   : (isNaN(Number(v)) ? d   : Number(v));
  const no = (v)        => (v===''||v===null||v===undefined) ? undefined : (isNaN(Number(v)) ? undefined : Number(v));
  const s  = (v)        => (v===''||v===null||v===undefined) ? undefined : String(v).trim() || undefined;
  const d  = (v)        => (v===''||v===null||v===undefined) ? undefined : v;

  return {
    driveDate:             d(body.driveDate),
    totalStudentsInvited:  n(body.totalStudentsInvited),
    totalStudentsAppeared: n(body.totalStudentsAppeared),
    totalHired:            n(body.totalHired),
    averageCtc:            no(body.averageCtc),
    highestCtc:            no(body.highestCtc),
    lowestCtc:             no(body.lowestCtc),
    futureScope:           s(body.futureScope),
    additionalPerks:       s(body.additionalPerks),
    companyFeedback:       s(body.companyFeedback),
    jobId: (body.jobId && body.jobId !== '') ? body.jobId : undefined,
    rolesAndPackages: Array.isArray(body.rolesAndPackages)
      ? body.rolesAndPackages
          .filter(r => r && r.role && String(r.role).trim())
          .map(r => ({
            role:             String(r.role).trim(),
            numberOfOpenings: n(r.numberOfOpenings, 1),
            ctcOffered:       n(r.ctcOffered),
            joiningLocation:  s(r.joiningLocation) || '',
          }))
      : [],
  };
};

/* POST /api/reports/hr  — create draft */
const createReport = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company profile not found.' });

  const data   = clean(req.body);
  const report = await PlacementReport.create({
    ...data,
    companyId:   company._id,
    submittedBy: req.user._id,
    status:      'draft',
  });
  res.status(201).json({ success: true, message: 'Report saved.', report });
};

/* POST /api/reports/hr/submit  — create + immediately submit in one request */
const createAndSubmit = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company profile not found.' });

  const data = clean(req.body);

  const report = await PlacementReport.create({
    ...data,
    companyId:   company._id,
    submittedBy: req.user._id,
    status:      'submitted',
    publishedAt: new Date(),
  });
  res.status(201).json({ success: true, message: 'Placement report submitted successfully.', report });
};

/* GET /api/reports/hr */
const getMyReports = async (req, res) => {
  const company = await getCompany(req.user._id);
  if (!company) return res.status(404).json({ success: false, message: 'Company not found.' });
  const reports = await PlacementReport.find({ companyId: company._id })
    .populate('jobId', 'title')
    .sort({ createdAt: -1 });
  res.json({ success: true, reports });
};

/* PUT /api/reports/hr/:id */
const updateReport = async (req, res) => {
  const company = await getCompany(req.user._id);
  const report  = await PlacementReport.findOne({ _id: req.params.id, companyId: company._id });
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
  if (report.status === 'submitted') return res.status(400).json({ success: false, message: 'Submitted reports cannot be edited.' });

  const data = clean(req.body);
  Object.keys(data).forEach(k => { if (data[k] !== undefined) report[k] = data[k]; });
  await report.save();
  res.json({ success: true, message: 'Report updated.', report });
};

/* PUT /api/reports/hr/:id/submit */
const submitReport = async (req, res) => {
  const company = await getCompany(req.user._id);
  const report  = await PlacementReport.findOne({ _id: req.params.id, companyId: company._id });
  if (!report) return res.status(404).json({ success: false, message: 'Report not found.' });
  report.status      = 'submitted';
  report.publishedAt = new Date();
  await report.save();
  res.json({ success: true, message: 'Report submitted.', report });
};

module.exports = { createReport, createAndSubmit, getMyReports, updateReport, submitReport };

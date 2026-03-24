const asyncHandler = require('../utils/asyncHandler');
const memberService = require('../services/memberService');

const addMember = asyncHandler(async (req, res) => {
    const { email, role } = req.body;
    const projectId = req.params.id;
    const member = await memberService.addMember(projectId, email, role || 'member', req.user.id);
    res.status(201).json({ success: true, member });
});

const removeMember = asyncHandler(async (req, res) => {
    const projectId = req.params.id;
    const userId = req.params.userId;
    await memberService.removeMember(projectId, userId, req.user.id);
    res.status(200).json({ success: true, message: 'Member removed' });
});

const getMembers = asyncHandler(async (req, res) => {
    const projectId = req.params.id;
    const members = await memberService.getMembers(projectId);
    res.status(200).json({ success: true, members });
});

module.exports = { addMember, removeMember, getMembers };
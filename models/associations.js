// Loads the User model to define its relationships.
const User = require('./User');
// Loads the Skill model to define its relationships.
const Skill = require('./Skill');
// Loads the UserSkill model to define its relationships.
const UserSkill = require('./UserSkill');
// Loads the SkillRequest model to define its relationships.
const SkillRequest = require('./SkillRequest');
// Loads the Match model to define its relationships.
const Match = require('./Match');
// Loads the Session model to define its relationships.
const Session = require('./Session');
// Loads the Review model to define its relationships.
const Review = require('./Review');

// Links students, skills, requests, matches, sessions, and reviews through their foreign keys.
User.hasMany(UserSkill, { foreignKey: 'user_id' });
UserSkill.belongsTo(User, { foreignKey: 'user_id' });

Skill.hasMany(UserSkill, { foreignKey: 'skill_id' });
UserSkill.belongsTo(Skill, { foreignKey: 'skill_id' });

User.hasMany(SkillRequest, { foreignKey: 'user_id' });
SkillRequest.belongsTo(User, { foreignKey: 'user_id' });

Skill.hasMany(SkillRequest, { foreignKey: 'skill_id' });
SkillRequest.belongsTo(Skill, { foreignKey: 'skill_id' });

User.hasMany(Match, {
    foreignKey: 'requester_id',
    as: 'requestedMatches'
});
Match.belongsTo(User, {
    foreignKey: 'requester_id',
    as: 'requester'
});

User.hasMany(Match, {
    foreignKey: 'partner_id',
    as: 'receivedMatches'
});
Match.belongsTo(User, {
    foreignKey: 'partner_id',
    as: 'partner'
});

Skill.hasMany(Match, {
    foreignKey: 'requested_skill_id',
    as: 'matchesRequestingSkill'
});
Match.belongsTo(Skill, {
    foreignKey: 'requested_skill_id',
    as: 'requestedSkill'
});

Skill.hasMany(Match, {
    foreignKey: 'offered_skill_id',
    as: 'matchesOfferingSkill'
});
Match.belongsTo(Skill, {
    foreignKey: 'offered_skill_id',
    as: 'offeredSkill'
});

Match.hasMany(Session, { foreignKey: 'match_id' });
Session.belongsTo(Match, { foreignKey: 'match_id' });

Session.hasMany(Review, { foreignKey: 'session_id' });
Review.belongsTo(Session, { foreignKey: 'session_id' });

User.hasMany(Review, {
    foreignKey: 'reviewer_id',
    as: 'reviewsWritten'
});
Review.belongsTo(User, {
    foreignKey: 'reviewer_id',
    as: 'reviewer'
});

module.exports = {
    User,
    Skill,
    UserSkill,
    SkillRequest,
    Match,
    Session,
    Review
};

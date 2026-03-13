const db = require('../db');
const crypto = require('crypto');

const SALT = 'workforce-mvp-2024';
function hashPassword(password) {
  return crypto.createHash('sha256').update(SALT + password).digest('hex');
}

function seedDatabase() {
  const count = db.prepare('SELECT COUNT(*) as count FROM users').get().count;
  if (count > 0) return;

  const seedAll = db.transaction(() => {
    // ── Users ──
    const insertUser = db.prepare(`
      INSERT INTO users (email, passwordHash, role, name, organization, region, isApproved, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertUser.run('admin@workforce.org', hashPassword('admin123'), 'admin', 'Sarah Chen', 'Workforce Development Board', 'Northeast', 1, '2024-01-15 10:00:00');
    insertUser.run('m.torres@techvista.com', hashPassword('employer123'), 'employer', 'Michael Torres', 'TechVista Solutions', 'West Coast', 1, '2024-02-01 09:00:00');
    insertUser.run('l.johnson@greenbuild.com', hashPassword('employer123'), 'employer', 'Lisa Johnson', 'GreenBuild Corp', 'Southeast', 1, '2024-02-15 11:00:00');
    insertUser.run('d.park@meridian.com', hashPassword('employer123'), 'employer', 'David Park', 'Meridian Healthcare', 'Midwest', 1, '2024-03-01 08:00:00');
    insertUser.run('alex.r@email.com', hashPassword('user123'), 'user', 'Alex Rivera', null, 'Southwest', 1, '2024-03-10 14:00:00');

    // ── Employers ──
    const insertEmployer = db.prepare(`
      INSERT INTO employers (userId, companyName, industry, contactName, contactEmail, region, accessStatus, engagementScore, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertEmployer.run(2, 'TechVista Solutions', 'Technology', 'Michael Torres', 'm.torres@techvista.com', 'West Coast', 'approved', 85, '2024-02-01 09:00:00');
    insertEmployer.run(3, 'GreenBuild Corp', 'Construction', 'Lisa Johnson', 'l.johnson@greenbuild.com', 'Southeast', 'approved', 72, '2024-02-15 11:00:00');
    insertEmployer.run(4, 'Meridian Healthcare', 'Healthcare', 'David Park', 'd.park@meridian.com', 'Midwest', 'approved', 91, '2024-03-01 08:00:00');
    insertEmployer.run(null, 'Harvest Foods Co', 'Agriculture', 'Maria Santos', 'maria@harvestfoods.com', 'Southwest', 'pending', 0, '2024-04-10 15:00:00');
    insertEmployer.run(null, 'CloudScale Inc', 'Technology', 'Kevin Wright', 'kevin@cloudscale.io', 'West Coast', 'approved', 65, '2024-03-20 10:30:00');

    // ── Intake Submissions ──
    const insertSub = db.prepare(`
      INSERT INTO intake_submissions (firstName, lastName, email, phone, careerStage, interests, educationLevel, region, participationHistory, permissions, segmentTags, status, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertSub.run('Jordan', 'Williams', 'jordan.w@email.com', '555-0101', 'exploring', '["Technology","Healthcare"]', 'some-college', 'Northeast', '["Career Fair 2024"]', '{"contact":true,"share":true}', '["young-adult","tech-interested"]', 'new', '2024-06-01 09:30:00');
    insertSub.run('Emily', 'Chen', 'emily.c@email.com', '555-0102', 'early-career', '["Technology","Finance"]', 'bachelors', 'West Coast', '["Workshop 2024","Mentorship Program"]', '{"contact":true,"share":true}', '["college-grad","tech-ready"]', 'qualified', '2024-05-15 11:00:00');
    insertSub.run('Marcus', 'Brown', 'marcus.b@email.com', '555-0103', 'career-change', '["Construction","Manufacturing"]', 'associates', 'Southeast', '["Job Fair 2023","Skills Training"]', '{"contact":true,"share":false}', '["career-changer","trades-interested"]', 'matched', '2024-04-20 14:00:00');
    insertSub.run('Priya', 'Patel', 'priya.p@email.com', '555-0104', 'mid-career', '["Healthcare","Education"]', 'masters', 'Midwest', '["Conference 2024"]', '{"contact":true,"share":true}', '["experienced","healthcare-focus"]', 'placed', '2024-04-10 10:15:00');
    insertSub.run('Carlos', 'Mendez', 'carlos.m@email.com', '555-0105', 'returning', '["Construction","Energy"]', 'high-school', 'Southwest', '["Reentry Program 2024"]', '{"contact":true,"share":true}', '["returning-worker","trades-interested"]', 'qualified', '2024-05-25 16:00:00');
    insertSub.run('Sarah', 'Kim', 'sarah.k@email.com', '555-0106', 'early-career', '["Technology"]', 'bachelors', 'West Coast', '["Bootcamp 2024"]', '{"contact":true,"share":true}', '["bootcamp-grad","tech-ready"]', 'placed', '2024-03-15 09:00:00');
    insertSub.run('Dwayne', 'Jackson', 'dwayne.j@email.com', '555-0107', 'exploring', '["Healthcare","Agriculture"]', 'high-school', 'Southeast', '[]', '{"contact":true,"share":false}', '["young-adult","exploring"]', 'new', '2024-06-10 13:30:00');
    insertSub.run('Anna', 'Kowalski', 'anna.k@email.com', '555-0108', 'mid-career', '["Finance","Technology"]', 'masters', 'Northeast', '["Networking Event 2024","Career Fair 2024"]', '{"contact":true,"share":true}', '["experienced","finance-tech"]', 'qualified', '2024-05-01 11:45:00');
    insertSub.run('Tomas', 'Reyes', 'tomas.r@email.com', '555-0109', 'career-change', '["Healthcare"]', 'associates', 'Midwest', '["Health Career Workshop"]', '{"contact":true,"share":true}', '["career-changer","healthcare-interested"]', 'matched', '2024-04-28 08:30:00');
    insertSub.run('Olivia', 'Thompson', 'olivia.t@email.com', '555-0110', 'early-career', '["Education","Healthcare"]', 'bachelors', 'Pacific Northwest', '["Teaching Fellows Program"]', '{"contact":true,"share":true}', '["college-grad","education-focus"]', 'new', '2024-06-05 10:00:00');
    insertSub.run('James', 'Wright', 'james.w@email.com', '555-0111', 'returning', '["Manufacturing","Energy"]', 'some-college', 'Midwest', '["Veterans Program 2024"]', '{"contact":true,"share":true}', '["veteran","manufacturing-ready"]', 'qualified', '2024-05-18 15:00:00');
    insertSub.run('Fatima', 'Hassan', 'fatima.h@email.com', '555-0112', 'exploring', '["Technology","Education"]', 'some-college', 'Southwest', '["STEM Workshop 2024"]', '{"contact":true,"share":true}', '["young-adult","stem-interested"]', 'new', '2024-06-12 09:15:00');

    // ── Jobs ──
    const insertJob = db.prepare(`
      INSERT INTO jobs (employerId, title, description, location, region, careerPathway, requirements, salaryRange, status, postedAt, expiresAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `);
    insertJob.run(1, 'Junior Software Developer', 'Join our engineering team to build modern web applications using React, Node.js, and cloud technologies. Mentorship and growth opportunities provided.', 'San Francisco, CA', 'West Coast', 'Technology', 'JavaScript, React, Node.js, Git', '$65,000 - $85,000', 'active', '2024-05-01 10:00:00', '2024-09-01');
    insertJob.run(1, 'DevOps Engineer', 'Manage cloud infrastructure and CI/CD pipelines. Work with AWS, Docker, and Kubernetes in a fast-paced environment.', 'Remote', 'West Coast', 'Technology', 'AWS, Docker, Kubernetes, Linux, CI/CD', '$90,000 - $120,000', 'active', '2024-05-15 09:00:00', '2024-09-15');
    insertJob.run(2, 'Construction Project Manager', 'Lead sustainable building projects from planning through completion. Green building certification preferred.', 'Atlanta, GA', 'Southeast', 'Construction', 'Project Management, LEED certification, 5+ years experience', '$75,000 - $95,000', 'active', '2024-04-20 11:00:00', '2024-08-20');
    insertJob.run(2, 'Apprentice Electrician', 'Hands-on electrical apprenticeship in commercial and residential green construction projects. Training provided.', 'Charlotte, NC', 'Southeast', 'Construction', 'High school diploma, physical fitness, willingness to learn', '$35,000 - $45,000', 'active', '2024-05-10 14:00:00', '2024-10-10');
    insertJob.run(3, 'Registered Nurse - ICU', 'Provide critical care nursing in our state-of-the-art ICU. Competitive benefits and sign-on bonus available.', 'Chicago, IL', 'Midwest', 'Healthcare', 'RN license, BLS/ACLS certification, 2+ years ICU experience', '$68,000 - $92,000', 'active', '2024-04-15 08:00:00', '2024-08-15');
    insertJob.run(3, 'Medical Lab Technician', 'Perform diagnostic testing and analysis in our clinical laboratory. Day shift with rotating weekends.', 'Milwaukee, WI', 'Midwest', 'Healthcare', 'MLT certification, associates degree in lab science', '$45,000 - $58,000', 'active', '2024-05-20 10:30:00', '2024-09-20');
    insertJob.run(5, 'Full Stack Developer', 'Build scalable cloud applications for our enterprise clients. Remote-first culture with quarterly team meetups.', 'Remote', 'West Coast', 'Technology', 'React, Python, PostgreSQL, AWS', '$95,000 - $130,000', 'active', '2024-05-25 09:00:00', '2024-09-25');
    insertJob.run(1, 'UX Designer', 'Design intuitive user experiences for our SaaS products. Collaborate with engineering and product teams.', 'San Francisco, CA', 'West Coast', 'Technology', 'Figma, user research, prototyping, 3+ years experience', '$80,000 - $110,000', 'active', '2024-06-01 10:00:00', '2024-10-01');
    insertJob.run(3, 'Physical Therapist', 'Provide rehabilitative care in outpatient setting. Flexible scheduling and professional development budget.', 'Detroit, MI', 'Midwest', 'Healthcare', 'DPT degree, state PT license', '$72,000 - $88,000', 'closed', '2024-03-01 08:00:00', '2024-06-01');
    insertJob.run(2, 'Solar Installation Technician', 'Install and maintain solar panel systems on commercial buildings. Training and certifications provided.', 'Tampa, FL', 'Southeast', 'Energy', 'Electrical fundamentals, comfortable working at heights', '$40,000 - $55,000', 'active', '2024-06-05 11:00:00', '2024-10-05');

    // ── Placements ──
    const insertPlacement = db.prepare(`
      INSERT INTO placements (submissionId, jobId, employerId, status, placedAt, outcome, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertPlacement.run(2, 1, 1, 'confirmed', '2024-06-15 10:00:00', 'successful', '2024-06-15 10:00:00');
    insertPlacement.run(4, 5, 3, 'confirmed', '2024-05-20 09:00:00', 'successful', '2024-05-20 09:00:00');
    insertPlacement.run(6, 7, 5, 'confirmed', '2024-04-25 14:00:00', 'successful', '2024-04-25 14:00:00');
    insertPlacement.run(3, 3, 2, 'pending', '2024-06-20 11:00:00', null, '2024-06-20 11:00:00');
    insertPlacement.run(9, 6, 3, 'pending', '2024-06-10 10:30:00', null, '2024-06-10 10:30:00');
    insertPlacement.run(5, 10, 2, 'confirmed', '2024-06-25 09:00:00', 'successful', '2024-06-25 09:00:00');
    insertPlacement.run(11, 4, 2, 'pending', '2024-06-18 15:00:00', null, '2024-06-18 15:00:00');
    insertPlacement.run(8, 2, 1, 'confirmed', '2024-06-05 08:30:00', 'successful', '2024-06-05 08:30:00');

    // ── Content Blocks ──
    const insertContent = db.prepare(`
      INSERT INTO content_blocks (section, pathway, title, body, mediaUrl, sortOrder, isPublished, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `);
    // Homepage
    insertContent.run('homepage', null, 'Building Tomorrow\'s Workforce Today', 'Connect with career pathways, training programs, and employers who are shaping the future. Our platform bridges the gap between talent and opportunity across every industry.', null, 1, 1, '2024-01-20 10:00:00');
    insertContent.run('homepage', null, 'Explore Career Pathways', 'Discover in-demand careers across healthcare, technology, construction, manufacturing, and more. Each pathway includes training resources, mentorship, and direct employer connections.', null, 2, 1, '2024-01-20 10:05:00');
    insertContent.run('homepage', null, 'For Employers', 'Access a diverse pipeline of qualified candidates. Post jobs, review applicants, and build your workforce with our streamlined employer portal.', null, 3, 1, '2024-01-20 10:10:00');
    insertContent.run('homepage', null, 'For Educators', 'Partner with us to align curricula with workforce demands. Connect your students directly to employers and career pathways that match their skills.', null, 4, 1, '2024-01-20 10:15:00');
    insertContent.run('homepage', null, 'Community Impact', 'Over 500 participants placed, 50+ employer partners, and growing engagement across 6 regions. See how we\'re making a difference in workforce development.', null, 5, 1, '2024-01-20 10:20:00');

    // Career Pathways
    insertContent.run('career-pathways', 'technology', 'Technology Careers', 'From software development to cybersecurity, technology careers offer competitive salaries and remote work opportunities. Our partners include leading tech companies seeking diverse talent at all experience levels.', null, 1, 1, '2024-01-25 10:00:00');
    insertContent.run('career-pathways', 'healthcare', 'Healthcare Careers', 'Healthcare remains one of the fastest-growing sectors. Explore roles from nursing and lab technology to physical therapy and healthcare administration, with pathways for every education level.', null, 2, 1, '2024-01-25 10:05:00');
    insertContent.run('career-pathways', 'construction', 'Construction & Trades', 'Skilled trades offer excellent earning potential and job security. From electricians to project managers, the construction industry needs workers at every level. Apprenticeships and training available.', null, 3, 1, '2024-01-25 10:10:00');
    insertContent.run('career-pathways', 'manufacturing', 'Manufacturing & Energy', 'Modern manufacturing combines traditional skills with cutting-edge technology. Solar installation, advanced manufacturing, and sustainable energy roles are growing rapidly.', null, 4, 1, '2024-01-25 10:15:00');
    insertContent.run('career-pathways', 'education', 'Education & Training', 'Shape the next generation as a teacher, trainer, or education administrator. Flexible pathways from classroom teaching to corporate training and instructional design.', null, 5, 1, '2024-01-25 10:20:00');

    // Employer section
    insertContent.run('employer', null, 'Partner With Us', 'Join our network of forward-thinking employers. Access pre-screened candidates matched to your specific needs, reduce time-to-hire, and build a diverse workforce pipeline.', null, 1, 1, '2024-02-01 10:00:00');
    insertContent.run('employer', null, 'How It Works', 'Register your organization, post open positions, and receive matched candidate profiles. Our workforce specialists support you throughout the hiring process, from job posting to placement.', null, 2, 1, '2024-02-01 10:05:00');
    insertContent.run('employer', null, 'Success Stories', 'TechVista Solutions reduced their hiring time by 40% through our platform. GreenBuild Corp filled 15 apprenticeship positions in just 3 weeks. Join the growing list of satisfied employer partners.', null, 3, 1, '2024-02-01 10:10:00');

    // Educator section
    insertContent.run('educator', null, 'Educator Partnerships', 'Align your programs with real workforce demand. We provide data-driven insights on in-demand skills, direct employer connections for your students, and collaborative curriculum development support.', null, 1, 1, '2024-02-05 10:00:00');
    insertContent.run('educator', null, 'Student Pipeline', 'Create direct pathways from your classrooms to careers. Our intake system captures student interests and skills, matching them with employers actively hiring in their fields.', null, 2, 1, '2024-02-05 10:05:00');
    insertContent.run('educator', null, 'Resources & Data', 'Access workforce analytics to inform your program development. See which skills employers demand most, track graduate outcomes, and demonstrate program effectiveness with our reporting tools.', null, 3, 1, '2024-02-05 10:10:00');

    // Ambassador section
    insertContent.run('ambassador', null, 'Become an Ambassador', 'Help us reach more communities by becoming a workforce ambassador. Share career opportunities, host information sessions, and guide individuals through their workforce journey.', null, 1, 1, '2024-02-10 10:00:00');
    insertContent.run('ambassador', null, 'Ambassador Benefits', 'Receive training and resources to effectively promote workforce opportunities. Earn recognition for your community impact, access exclusive networking events, and build your professional portfolio.', null, 2, 1, '2024-02-10 10:05:00');
    insertContent.run('ambassador', null, 'Community Impact', 'Our ambassadors have referred over 200 participants to career programs, hosted 35 community sessions, and helped connect under-served populations with life-changing career opportunities.', null, 3, 1, '2024-02-10 10:10:00');

    // ── Engagement Events ──
    const insertEvent = db.prepare(`
      INSERT INTO engagement_events (userId, submissionId, eventType, source, region, metadata, createdAt)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `);
    insertEvent.run(null, 1, 'form_start', 'website', 'Northeast', '{"page":"intake"}', '2024-06-01 09:25:00');
    insertEvent.run(null, 1, 'form_complete', 'website', 'Northeast', '{"page":"intake","duration":300}', '2024-06-01 09:30:00');
    insertEvent.run(null, 2, 'form_complete', 'website', 'West Coast', '{"page":"intake","duration":240}', '2024-05-15 11:00:00');
    insertEvent.run(null, 3, 'form_complete', 'referral', 'Southeast', '{"page":"intake","referrer":"career-fair"}', '2024-04-20 14:00:00');
    insertEvent.run(null, 4, 'form_complete', 'website', 'Midwest', '{"page":"intake","duration":180}', '2024-04-10 10:15:00');
    insertEvent.run(2, null, 'login', 'website', 'West Coast', '{}', '2024-06-01 08:00:00');
    insertEvent.run(3, null, 'login', 'website', 'Southeast', '{}', '2024-06-02 09:30:00');
    insertEvent.run(4, null, 'login', 'website', 'Midwest', '{}', '2024-06-03 10:00:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Northeast', '{"page":"career-pathways"}', '2024-06-05 11:00:00');
    insertEvent.run(null, null, 'page_view', 'website', 'West Coast', '{"page":"employer"}', '2024-06-05 12:00:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Southeast', '{"page":"career-pathways"}', '2024-06-06 09:00:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Midwest', '{"page":"homepage"}', '2024-06-06 10:30:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Southwest', '{"page":"ambassador"}', '2024-06-07 14:00:00');
    insertEvent.run(null, 5, 'form_complete', 'referral', 'Southwest', '{"page":"intake","referrer":"reentry-program"}', '2024-05-25 16:00:00');
    insertEvent.run(null, 6, 'form_complete', 'website', 'West Coast', '{"page":"intake","duration":200}', '2024-03-15 09:00:00');
    insertEvent.run(2, null, 'job_post', 'employer-portal', 'West Coast', '{"jobId":1}', '2024-05-01 10:05:00');
    insertEvent.run(3, null, 'job_post', 'employer-portal', 'Southeast', '{"jobId":3}', '2024-04-20 11:05:00');
    insertEvent.run(4, null, 'job_post', 'employer-portal', 'Midwest', '{"jobId":5}', '2024-04-15 08:05:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Pacific Northwest', '{"page":"educator"}', '2024-06-08 11:00:00');
    insertEvent.run(null, null, 'page_view', 'website', 'Northeast', '{"page":"career-pathways"}', '2024-06-09 15:00:00');
    insertEvent.run(1, null, 'login', 'website', 'Northeast', '{}', '2024-06-10 08:00:00');
    insertEvent.run(null, 7, 'form_complete', 'website', 'Southeast', '{"page":"intake","duration":420}', '2024-06-10 13:35:00');
    insertEvent.run(null, 10, 'form_complete', 'referral', 'Pacific Northwest', '{"page":"intake","referrer":"educator-partner"}', '2024-06-05 10:05:00');
    insertEvent.run(null, 12, 'form_complete', 'website', 'Southwest', '{"page":"intake","duration":260}', '2024-06-12 09:20:00');
  });

  seedAll();
  console.log('Database seeded with sample data');
}

module.exports = { seedDatabase };

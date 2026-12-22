import 'package:flutter/widgets.dart';

import 'ionicons.dart';

typedef Option = ({String id, String label, IconData? icon});

const categories = [
  'All',
  'Technology',
  'AI',
  'Internships',
  'Startups',
  'Exams',
  'Finance',
  'Career',
  'Education',
];

const List<Option> branches = [
  (id: 'CS', label: 'Computer Science', icon: Ionicons.codeSlash),
  (id: 'IT', label: 'Information Technology', icon: Ionicons.hardwareChip),
  (id: 'ECE', label: 'Electronics & Comm.', icon: Ionicons.radio),
  (id: 'EE', label: 'Electrical Eng.', icon: Ionicons.flash),
  (id: 'ME', label: 'Mechanical Eng.', icon: Ionicons.cog),
  (id: 'CE', label: 'Civil Engineering', icon: Ionicons.business),
  (id: 'Engineering', label: 'Other Engineering', icon: Ionicons.construct),
  (id: 'Commerce', label: 'Commerce', icon: Ionicons.trendingUp),
  (id: 'BBA', label: 'BBA / Management', icon: Ionicons.briefcase),
  (id: 'MBA', label: 'MBA', icon: Ionicons.statsChart),
  (id: 'Law', label: 'Law', icon: Ionicons.scale),
  (id: 'Arts', label: 'Arts & Humanities', icon: Ionicons.brush),
  (id: 'Science', label: 'Sciences', icon: Ionicons.flask),
  (id: 'Medical', label: 'Medical / Health', icon: Ionicons.medkit),
  (id: 'Pharmacy', label: 'Pharmacy', icon: Ionicons.fitness),
  (id: 'Design', label: 'Design', icon: Ionicons.colorPalette),
  (id: 'Architecture', label: 'Architecture', icon: Ionicons.cube),
  (id: 'Agriculture', label: 'Agriculture', icon: Ionicons.leaf),
  (id: 'Journalism', label: 'Journalism / Media', icon: Ionicons.newspaper),
  (id: 'Other', label: 'Other', icon: Ionicons.school),
];

const List<Option> interests = [
  (id: 'AI', label: 'Artificial Intelligence', icon: null),
  (id: 'Startups', label: 'Startups', icon: null),
  (id: 'Internships', label: 'Internships', icon: null),
  (id: 'Exams', label: 'Competitive Exams', icon: null),
  (id: 'Technology', label: 'Technology', icon: null),
  (id: 'Finance', label: 'Finance & Investing', icon: null),
  (id: 'Career', label: 'Career Growth', icon: null),
  (id: 'Education', label: 'Education & Courses', icon: null),
  (id: 'Coding', label: 'Coding & Development', icon: null),
  (id: 'Data Science', label: 'Data Science', icon: null),
  (id: 'Cybersecurity', label: 'Cybersecurity', icon: null),
  (id: 'Blockchain', label: 'Blockchain & Web3', icon: null),
  (id: 'Marketing', label: 'Digital Marketing', icon: null),
  (id: 'Research', label: 'Research & Innovation', icon: null),
  (id: 'Design', label: 'UI/UX Design', icon: null),
  (id: 'Health', label: 'Health & Wellness', icon: null),
  (id: 'Cloud', label: 'Cloud Computing', icon: null),
  (id: 'Mobile Dev', label: 'Mobile Development', icon: null),
  (id: 'IoT', label: 'IoT & Hardware', icon: null),
  (id: 'ML', label: 'Machine Learning', icon: null),
  (id: 'Robotics', label: 'Robotics', icon: null),
  (id: 'Gaming', label: 'Gaming & Esports', icon: null),
  (id: 'Social Media', label: 'Social Media', icon: null),
  (id: 'Public Speaking', label: 'Public Speaking', icon: null),
];

const List<Option> goals = [
  (id: 'Placement', label: 'Get Placed', icon: Ionicons.briefcaseOutline),
  (id: 'Higher Studies', label: 'Higher Studies', icon: Ionicons.schoolOutline),
  (id: 'Freelancing', label: 'Freelancing', icon: Ionicons.laptopOutline),
  (id: 'Startup', label: 'Build a Startup', icon: Ionicons.rocketOutline),
  (id: 'Upskilling', label: 'Upskill & Learn', icon: Ionicons.bulbOutline),
  (id: 'Government Job', label: 'Government Job', icon: Ionicons.shieldOutline),
  (id: 'Abroad', label: 'Study Abroad', icon: Ionicons.airplaneOutline),
  (id: 'Research', label: 'Research & PhD', icon: Ionicons.flaskOutline),
  (
    id: 'Creative',
    label: 'Creative Career',
    icon: Ionicons.colorPaletteOutline,
  ),
  (
    id: 'Side Hustle',
    label: 'Side Hustle / Income',
    icon: Ionicons.cashOutline,
  ),
];

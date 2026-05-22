const mongoose = require("mongoose");
require("dotenv").config();

const User = require("./models/User");
const Contact = require("./models/Contact");

const USER_EMAIL = "parthgarg351@gmail.com";

const contacts = [
  // January
  {
    name: "Himanshu sunil chachu",
    birthDate: new Date("2000-01-05"),
    relationship: "family",
  },
  {
    name: "Tarun Bansal",
    birthDate: new Date("2000-01-06"),
    relationship: "friend",
  },
  { name: "Arunav", birthDate: new Date("2000-01-08"), relationship: "friend" },
  {
    name: "Gourav Mehta",
    birthDate: new Date("2000-01-23"),
    relationship: "friend",
  },
  // February
  { name: "Haiyaa", birthDate: new Date("2000-02-04"), relationship: "friend" },
  {
    name: "Amaan sir",
    birthDate: new Date("2000-02-14"),
    relationship: "colleague",
  },
  { name: "Parini", birthDate: new Date("2000-02-15"), relationship: "friend" },
  {
    name: "Aditi Monga",
    birthDate: new Date("2000-02-17"),
    relationship: "friend",
  },
  {
    name: "Abhimanyu",
    birthDate: new Date("2000-02-20"),
    relationship: "friend",
  },
  {
    name: "Govind mamu",
    birthDate: new Date("2000-02-26"),
    relationship: "family",
  },
  {
    name: "Ritu Mosi",
    birthDate: new Date("2000-02-26"),
    relationship: "family",
  },
  // March
  { name: "Guddu", birthDate: new Date("2000-03-28"), relationship: "friend" },
  // April
  {
    name: "Fascist",
    birthDate: new Date("2000-04-04"),
    relationship: "friend",
  },
  {
    name: "Jatin tau",
    birthDate: new Date("2000-04-17"),
    relationship: "family",
  },
  { name: "Pari", birthDate: new Date("2000-04-17"), relationship: "friend" },
  {
    name: "Jay Aggarwal",
    birthDate: new Date("2000-04-23"),
    relationship: "friend",
  },
  {
    name: "Pulkit Sunil chachu",
    birthDate: new Date("2000-04-20"),
    relationship: "family",
  },
  {
    name: "Mridul Sharma",
    birthDate: new Date("2000-04-30"),
    relationship: "friend",
  },
  // May
  {
    name: "Rajjo stonkar",
    birthDate: new Date("2000-05-03"),
    relationship: "friend",
  },
  {
    name: "Madrani",
    birthDate: new Date("2000-05-09"),
    relationship: "friend",
  },
  {
    name: "Namjoshi",
    birthDate: new Date("2000-05-15"),
    relationship: "friend",
  },
  // July
  { name: "Gogi", birthDate: new Date("2000-07-07"), relationship: "friend" },
  { name: "Kanu", birthDate: new Date("2000-07-22"), relationship: "friend" },
  { name: "Baba", birthDate: new Date("2000-07-31"), relationship: "family" },
  // August
  {
    name: "Krish Gupta",
    birthDate: new Date("2000-08-11"),
    relationship: "friend",
  },
  {
    name: "Mutha Sir",
    birthDate: new Date("2000-08-14"),
    relationship: "colleague",
  },
  { name: "Tarika", birthDate: new Date("2000-08-18"), relationship: "friend" },
  {
    name: "Garvit Bharti",
    birthDate: new Date("2000-08-28"),
    relationship: "friend",
  },
  // September
  { name: "Rabada", birthDate: new Date("2000-09-04"), relationship: "friend" },
  { name: "Samkit", birthDate: new Date("2000-09-12"), relationship: "friend" },
  { name: "Gullu", birthDate: new Date("2000-09-18"), relationship: "friend" },
  {
    name: "Nishtha pandey",
    birthDate: new Date("2000-09-22"),
    relationship: "friend",
  },
  { name: "Garv", birthDate: new Date("2000-09-25"), relationship: "friend" },
  { name: "Aryan", birthDate: new Date("2000-09-30"), relationship: "friend" },
  // October
  {
    name: "Shiwani",
    birthDate: new Date("2000-10-06"),
    relationship: "friend",
  },
  {
    name: "Akshat sudhanshu",
    birthDate: new Date("2000-10-08"),
    relationship: "friend",
  },
  { name: "Deepak", birthDate: new Date("2000-10-11"), relationship: "friend" },
  { name: "Nitya", birthDate: new Date("2000-10-13"), relationship: "friend" },
  { name: "Newman", birthDate: new Date("2000-10-17"), relationship: "friend" },
  { name: "Gitu", birthDate: new Date("2000-10-22"), relationship: "friend" },
  { name: "Prince", birthDate: new Date("2000-10-23"), relationship: "friend" },
  {
    name: "Betichod",
    birthDate: new Date("2000-10-31"),
    relationship: "friend",
  },
  // November
  {
    name: "Barkha bua",
    birthDate: new Date("2000-11-01"),
    relationship: "family",
  },
  { name: "Kedia", birthDate: new Date("2000-11-03"), relationship: "friend" },
  { name: "Yash", birthDate: new Date("2000-11-09"), relationship: "friend" },
  {
    name: "Akshat manas",
    birthDate: new Date("2000-11-11"),
    relationship: "friend",
  },
  { name: "Vineet", birthDate: new Date("2000-11-12"), relationship: "friend" },
  {
    name: "Radhika audi",
    birthDate: new Date("2000-11-15"),
    relationship: "friend",
  },
  { name: "Manan", birthDate: new Date("2000-11-18"), relationship: "friend" },
  { name: "Ananya", birthDate: new Date("2000-11-24"), relationship: "friend" },
  {
    name: "Paridhi Maheshwari",
    birthDate: new Date("2000-11-30"),
    relationship: "friend",
  },
  // December
  {
    name: "Shubham sir",
    birthDate: new Date("2000-12-01"),
    relationship: "colleague",
  },
  { name: "Rss", birthDate: new Date("2000-12-01"), relationship: "friend" },
  {
    name: "Ruchitha",
    birthDate: new Date("2000-12-01"),
    relationship: "friend",
  },
  {
    name: "Rathore sir",
    birthDate: new Date("2000-12-04"),
    relationship: "colleague",
  },
  { name: "Tushar", birthDate: new Date("2000-12-04"), relationship: "friend" },
  {
    name: "Harshit",
    birthDate: new Date("2000-12-14"),
    relationship: "friend",
  },
  { name: "Sanchi", birthDate: new Date("2000-12-22"), relationship: "friend" },
  {
    name: "Sourabh Joshi Sir",
    birthDate: new Date("2000-12-22"),
    relationship: "colleague",
  },
  { name: "Arjit", birthDate: new Date("2000-12-24"), relationship: "friend" },
  {
    name: "Asha mami",
    birthDate: new Date("2000-12-25"),
    relationship: "family",
  },
];

async function run() {
  await mongoose.connect(process.env.MONGO_URI);
  console.log("Connected to MongoDB");

  const user = await User.findOne({ email: USER_EMAIL });
  if (!user) {
    console.error(`User not found: ${USER_EMAIL}`);
    process.exit(1);
  }
  console.log(`Found user: ${user.name || user.email} (${user._id})`);

  const docs = contacts.map((c) => ({
    ...c,
    userId: user._id,
    isActive: true,
  }));

  const result = await Contact.insertMany(docs, { ordered: false });
  console.log(`✅ Inserted ${result.length} contacts successfully!`);

  await mongoose.disconnect();
}

run().catch((err) => {
  console.error("Error:", err);
  process.exit(1);
});

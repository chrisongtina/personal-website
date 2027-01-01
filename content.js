// Edit the About and Contact pages here.
const portfolio = {
  name: "Christina (Kieun) Song",
  email: "ks2483@cornell.edu",
  linkedIn: "https://www.linkedin.com/in/kieun-christina-song",
  credit: "",
  bio: [
    "I’m an aspiring architect and a third-year B.Arch. student at Cornell University. I love hands-on problem solving and am especially interested in sustainable, community-centered architecture and real estate development.",
    "I fell in love with architecture on a mission trip to Ejido Zarahemla, Mexico, with Johns Creek Korean Church in June 2024. We helped build a home for Santiago, a single father of six. As we framed the walls, I pictured where all seven would gather for a meal and where a child might find a quiet place to study.",
    "The following summer, I returned to help Maximo, who was raising his daughter as a single father. Their home lacked proper plumbing and other basic infrastructure. Thinking about her grandmother’s needs made me consider how the path from a bed to a bathroom could affect a person’s independence.",
    "Both families taught me that wherever I design in the world, my first task is to listen and understand how people live.",
    "I was born in Korea and lived in Charlotte, Duluth, Alpharetta, Beijing, and Seoul before moving to Ithaca.",
    "Outside the studio, I enjoy painting with watercolors and playing the acoustic guitar. I love animals and spending time in nature, especially hiking and swimming in Ithaca’s gorges. I’m up for almost any sport, and the tennis court is one of my favorite places to meet new people."
  ],

  education: [
    {
      school: "Cornell University",
      college: "College of Architecture, Art, and Planning",
      location: "Ithaca, NY",
      dates: "Expected Dec 2029",
      degree: "Bachelor of Architecture",
      minors: "Minors in Real Estate and Fine Arts",
      gpa: "3.73/4.30"
    }
  ],

  experience: [
    {
      role: "Real Estate Investments Intern",
      organization: "NH Investment & Securities",
      dates: "Jun 2026 – Jul 2026",
      location: "Yeouido, Seoul",
      description: "I evaluated land acquisitions for a logistics center expansion and a hotel development. I prepared investor materials comparing financing structures, collateral, and investment risks."
    },
    {
      role: "Architecture Lead",
      organization: "CU Sustainable Design Project Team",
      dates: "Jan 2026 – Present",
      location: "Ithaca, NY",
      description: "I lead an eight-person architecture team designing modular bike shelters for Ithaca. We test the design with 3D-printed models and CNC-milled prototypes before building at full scale."
    },
    {
      role: "Construction Lead",
      organization: "Dragon Day 2026",
      dates: "Jan 2026 – Mar 2026",
      location: "Ithaca, NY",
      description: "I led a class of 77 students in designing and building a 100-foot installation on a $3,500 budget. We used fabric under tension to bring the “Veiled” concept to life and invited visitors to walk through the structure."
    },
    {
      role: "Housing Construction & Maintenance Volunteer",
      organization: "Second Wind Cottages",
      dates: "Aug 2025 – Present",
      location: "Ithaca, NY",
      description: "I volunteered monthly at this faith-based transitional housing community for formerly incarcerated and unhoused residents. I helped lay a community building’s gravel foundation, maintained the grounds, and cleared cottages for new residents."
    },
    {
      role: "Student Head Monitor",
      organization: "Cornell AAP Information Technology",
      dates: "Aug 2025 – Present",
      location: "Ithaca, NY",
      description: "I lead a team of 15 student workers at Cornell AAP. We handle large-format plotting, equipment checkout, software troubleshooting, and access to documentation spaces."
    },
    {
      role: "Construction Volunteer",
      organization: "Johns Creek Korean Church",
      dates: "Jun 2025, Jun 2024",
      location: "Ejido Zarahemla, Mexico",
      description: "I helped build wood-framed homes for local families, from framing walls and assembling roofs to installing sheathing and furnishing interiors. I also worked on solar-powered infrastructure and built custom furniture."
    },
    {
      role: "Mold & Analysis Subteam Member",
      organization: "CU Concrete Canoe Project Team",
      dates: "Aug 2024 – Present",
      location: "Ithaca, NY",
      description: "I studied how hull geometry and shell thickness affect buoyancy, strength, and weight. I also built segmented foam molds and helped cast and reinforce the concrete hull."
    },
    {
      role: "Community Group Leader",
      organization: "Cornell CRU",
      dates: "Aug 2024 – Present",
      location: "Ithaca, NY",
      description: "I lead a weekly Bible study for 20 students and mentor group members. I also took part in Palisades Fire relief work with Samaritan’s Purse."
    }
  ],

  // Example design studies. Replace these with your work in display order.
  // Give each project a unique, permanent slug for its link.
  projects: [
    {
      slug: "courtyard-house",
      title: "Courtyard House",
      location: "Kyoto, Japan",
      year: "2025",
      type: "Residential",
      description: "A concrete upper floor projects over the entrance, sheltering a path around the courtyard. Sliding glass walls open the living rooms to the garden beneath the canopy of a maple tree.",
      image: "images/courtyard-house.webp",
      alt: "A maple casts shadows across a concrete house with timber screens."
    },
    {
      slug: "tide-pavilion",
      title: "Tide Pavilion",
      location: "Cascais, Portugal",
      year: "2025",
      type: "Cultural",
      description: "A curved wall hides the water on the approach to the pavilion. As the path turns, a low roof frames the Atlantic horizon and offers shade along the edge of the terrace.",
      image: "images/tide-pavilion.webp",
      alt: "A white curved wall leads to a shaded terrace overlooking the ocean."
    },
    {
      slug: "fjord-cabin",
      title: "Fjord Cabin",
      location: "Bergen, Norway",
      year: "2024",
      type: "Residential",
      description: "The cabin follows a narrow shelf in the rock between the pines. A single glazed gable looks out across the fjord while solid timber walls shelter the sleeping spaces from the trail.",
      image: "images/fjord-cabin.webp",
      alt: "A dark timber cabin with a glazed gable above a misty fjord."
    },
    {
      slug: "reading-room",
      title: "Forest Reading Room",
      location: "Seoul, South Korea",
      year: "2024",
      type: "Public library",
      description: "The library pairs a wall of books with a wall of trees. Long reading tables sit next to the windows, and an oak stair leads to quieter seats above the main room.",
      image: "images/reading-room.webp",
      alt: "Light from full-height windows falls across oak reading tables and shelves."
    },
    {
      slug: "brick-hall",
      title: "Brick Hall",
      location: "Copenhagen, Denmark",
      year: "2023",
      type: "Civic",
      description: "Tall brick piers carry the spacing of the surrounding townhouses along a new public hall. At street level the brickwork steps back to form a sheltered entrance facing the square.",
      image: "images/brick-hall.webp",
      alt: "Red brick piers frame the deep windows of a civic building on a tree-lined street."
    },
    {
      slug: "thermal-baths",
      title: "Thermal Baths",
      location: "Vals, Switzerland",
      year: "2023",
      type: "Wellness",
      description: "A narrow opening in the roof draws daylight down one wall of the bathing room. As people move through the pool, reflected light travels across the stone.",
      image: "images/thermal-baths.webp",
      alt: "A skylight illuminates a stone wall beside a still green pool."
    }
  ]
};

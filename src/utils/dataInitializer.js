const DATA_INITIALIZED_KEY = 'dataInitialized';
const EXPENSE_REPORTS_KEY = 'expenseReports';

export const generateSampleData = () => {
  const now = Date.now();
  const dayMs = 86400000; // 24 hours in milliseconds
  const tenMinMs = 600000; // 10 minutes in milliseconds

  const sampleExpenses = [
    // 1. Business trip to San Francisco (3 months ago)
    {
      id: 'exp_' + now + '_1',
      userId: 'demo-user',
      title: 'Q2 Sales Conference - San Francisco',
      description: 'Annual sales conference and team building',
      items: [
        { id: '1', description: 'Hotel Palace Downtown (2 nights)', amount: 380, category: 'accommodation', date: new Date(now - dayMs * 85).toISOString().split('T')[0] },
        { id: '2', description: 'Flight to San Francisco', amount: 420, category: 'transport', date: new Date(now - dayMs * 86).toISOString().split('T')[0] },
        { id: '3', description: 'Conference registration fee', amount: 150, category: 'conference', date: new Date(now - dayMs * 85).toISOString().split('T')[0] },
        { id: '4', description: 'Team dinner at Pier 39', amount: 95, category: 'meals', date: new Date(now - dayMs * 84).toISOString().split('T')[0] }
      ],
      totalAmount: 1045,
      status: 'approved',
      createdAt: new Date(now - dayMs * 87).toISOString(),
      submittedAt: new Date(now - dayMs * 83).toISOString(),
      approvedAt: new Date(now - dayMs * 83 + tenMinMs).toISOString(),
      lastModified: new Date(now - dayMs * 87).toISOString()
    },

    // 2. Client meeting expenses (2.5 months ago)
    {
      id: 'exp_' + now + '_2',
      userId: 'demo-user',
      title: 'Client Presentations - Chicago',
      description: 'Quarterly client review meetings',
      items: [
        { id: '5', description: 'Business lunch at Alinea', amount: 180, category: 'meals', date: new Date(now - dayMs * 70).toISOString().split('T')[0] },
        { id: '6', description: 'Taxi to client office', amount: 35, category: 'transport', date: new Date(now - dayMs * 70).toISOString().split('T')[0] }
      ],
      totalAmount: 215,
      status: 'approved',
      createdAt: new Date(now - dayMs * 71).toISOString(),
      submittedAt: new Date(now - dayMs * 69).toISOString(),
      approvedAt: new Date(now - dayMs * 69 + tenMinMs).toISOString(),
      lastModified: new Date(now - dayMs * 71).toISOString()
    },

    // 3. Office supplies and equipment (2 months ago)
    {
      id: 'exp_' + now + '_3',
      userId: 'demo-user',
      title: 'Home Office Setup',
      description: 'Equipment for remote work setup',
      items: [
        { id: '7', description: 'Ergonomic desk chair', amount: 295, category: 'office', date: new Date(now - dayMs * 55).toISOString().split('T')[0] },
        { id: '8', description: 'Standing desk converter', amount: 180, category: 'office', date: new Date(now - dayMs * 55).toISOString().split('T')[0] },
        { id: '9', description: 'Wireless headset for calls', amount: 120, category: 'office', date: new Date(now - dayMs * 54).toISOString().split('T')[0] }
      ],
      totalAmount: 595,
      status: 'approved',
      createdAt: new Date(now - dayMs * 56).toISOString(),
      submittedAt: new Date(now - dayMs * 53).toISOString(),
      approvedAt: new Date(now - dayMs * 53 + tenMinMs).toISOString(),
      lastModified: new Date(now - dayMs * 56).toISOString()
    },

    // 4. Training conference (1.5 months ago)
    {
      id: 'exp_' + now + '_4',
      userId: 'demo-user',
      title: 'DevOps Summit 2024',
      description: 'Professional development conference',
      items: [
        { id: '10', description: 'Conference ticket (2-day pass)', amount: 350, category: 'conference', date: new Date(now - dayMs * 40).toISOString().split('T')[0] }
      ],
      totalAmount: 350,
      status: 'approved',
      createdAt: new Date(now - dayMs * 42).toISOString(),
      submittedAt: new Date(now - dayMs * 38).toISOString(),
      approvedAt: new Date(now - dayMs * 38 + tenMinMs).toISOString(),
      lastModified: new Date(now - dayMs * 42).toISOString()
    },

    // 5. Local business meetings (1 month ago)
    {
      id: 'exp_' + now + '_5',
      userId: 'demo-user',
      title: 'Local Client Meetings',
      description: 'Series of client check-ins across the city',
      items: [
        { id: '11', description: 'Lunch at Union Square Cafe', amount: 75, category: 'meals', date: new Date(now - dayMs * 28).toISOString().split('T')[0] },
        { id: '12', description: 'Uber rides (3 trips)', amount: 42, category: 'transport', date: new Date(now - dayMs * 28).toISOString().split('T')[0] },
        { id: '13', description: 'Coffee meeting at Blue Bottle', amount: 18, category: 'meals', date: new Date(now - dayMs * 26).toISOString().split('T')[0] }
      ],
      totalAmount: 135,
      status: 'approved',
      createdAt: new Date(now - dayMs * 29).toISOString(),
      submittedAt: new Date(now - dayMs * 25).toISOString(),
      approvedAt: new Date(now - dayMs * 25 + tenMinMs).toISOString(),
      lastModified: new Date(now - dayMs * 29).toISOString()
    },

    // 6. Recent business trip (2 weeks ago) - pending
    {
      id: 'exp_' + now + '_6',
      userId: 'demo-user',
      title: 'Product Launch - Austin',
      description: 'Product launch event and customer meetings',
      items: [
        { id: '14', description: 'Hotel Austin Downtown (1 night)', amount: 160, category: 'accommodation', date: new Date(now - dayMs * 14).toISOString().split('T')[0] },
        { id: '15', description: 'Flight to Austin', amount: 280, category: 'transport', date: new Date(now - dayMs * 15).toISOString().split('T')[0] }
      ],
      totalAmount: 440,
      status: 'pending',
      createdAt: new Date(now - dayMs * 16).toISOString(),
      submittedAt: new Date(now - 300000).toISOString(), // 5 minutes ago
      lastModified: new Date(now - dayMs * 16).toISOString()
    },

    // 7. Current draft expense (work in progress)
    {
      id: 'exp_' + now + '_7',
      userId: 'demo-user',
      title: 'Weekly Team Lunch',
      description: 'Monthly team building lunch',
      items: [
        { id: '16', description: 'Team lunch at Mediterranean Grill', amount: 85, category: 'meals', date: new Date(now - dayMs * 2).toISOString().split('T')[0] }
      ],
      totalAmount: 85,
      status: 'draft',
      createdAt: new Date(now - dayMs * 1).toISOString(),
      submittedAt: null,
      lastModified: new Date(now - 60000).toISOString() // 1 minute ago
    }
  ];

  return sampleExpenses;
};

export const shouldInitializeData = () => {
  // Check if data has been manually initialized or reset
  const wasManuallyInitialized = localStorage.getItem(DATA_INITIALIZED_KEY);

  // Check if there's any existing expense data
  const existingExpenses = localStorage.getItem(EXPENSE_REPORTS_KEY);
  const hasExistingData = existingExpenses && JSON.parse(existingExpenses).length > 0;

  // Only initialize if:
  // 1. No data was manually initialized before (first app load or after manual reset)
  // 2. No existing expense data
  return !wasManuallyInitialized && !hasExistingData;
};

export const initializeAppData = () => {
  if (shouldInitializeData()) {
    try {
      const sampleData = generateSampleData();
      localStorage.setItem(EXPENSE_REPORTS_KEY, JSON.stringify(sampleData));
      localStorage.setItem(DATA_INITIALIZED_KEY, 'true');
      console.log('🔄 Auto-initialized app with sample data');
      return true;
    } catch (error) {
      console.error('Failed to initialize app data:', error);
      return false;
    }
  }
  return false;
};

export const markDataAsManuallyReset = () => {
  localStorage.removeItem(DATA_INITIALIZED_KEY);
};
// Intelligent content generators that analyze requirements and generate structured test content

interface Requirement {
  text: string
  type: 'functional' | 'non-functional' | 'ui' | 'integration' | 'security' | 'performance'
  priority: 'High' | 'Medium' | 'Low'
  features: string[]
  actions: string[]
}

interface TestScenario {
  title: string
  description: string
  priority: 'High' | 'Medium' | 'Low'
  requirementText: string
  feature: string
}

interface TestCase {
  title: string
  description: string
  steps: string[]
  expected: string
  priority: 'High' | 'Medium' | 'Low'
  scenarioTitle: string
}

// Analyze requirements and extract structured information
function analyzeRequirements(requirements: string): Requirement[] {
  const lines = requirements
    .split('\n')
    .map(line => line.trim())
    .filter(line => line.length > 0 && !line.match(/^(#|##|###)/)) // Filter out markdown headers
  
  const parsedRequirements: Requirement[] = []
  
  lines.forEach((line, index) => {
    const cleanLine = line.replace(/^[-*•]\s*/, '').trim()
    if (cleanLine.length < 5) return
    
    // Determine requirement type based on keywords
    let type: Requirement['type'] = 'functional'
    if (cleanLine.match(/ui|interface|design|layout|responsive/i)) type = 'ui'
    else if (cleanLine.match(/integrat|api|service|connect/i)) type = 'integration'
    else if (cleanLine.match(/security|auth|login|password|encrypt/i)) type = 'security'
    else if (cleanLine.match(/performance|speed|load|response time/i)) type = 'performance'
    else if (cleanLine.match(/usability|accessibility|ux/i)) type = 'non-functional'
    
    // Determine priority
    let priority: Requirement['priority'] = 'Medium'
    if (cleanLine.match(/critical|must|required|essential|important/i)) priority = 'High'
    else if (cleanLine.match(/nice to have|optional|future|enhancement/i)) priority = 'Low'
    else if (index < 3) priority = 'High' // First few requirements are usually high priority
    
    // Extract features (keywords like "user", "admin", "payment", etc.)
    const features = extractFeatures(cleanLine)
    
    // Extract actions (verbs like "login", "create", "delete", etc.)
    const actions = extractActions(cleanLine)
    
    parsedRequirements.push({
      text: cleanLine,
      type,
      priority,
      features,
      actions,
    })
  })
  
  return parsedRequirements
}

function extractFeatures(text: string): string[] {
  const featureKeywords = [
    'user', 'admin', 'customer', 'payment', 'order', 'product', 'cart', 'checkout',
    'profile', 'account', 'settings', 'dashboard', 'report', 'notification', 'email',
    'search', 'filter', 'export', 'import', 'upload', 'download', 'file', 'document'
  ]
  
  const features: string[] = []
  const lowerText = text.toLowerCase()
  
  featureKeywords.forEach(keyword => {
    if (lowerText.includes(keyword)) {
      features.push(keyword.charAt(0).toUpperCase() + keyword.slice(1))
    }
  })
  
  return features.length > 0 ? features : ['General Feature']
}

function extractActions(text: string): string[] {
  const actionPatterns = [
    /(?:should|must|can|will|able to)\s+(\w+)/gi,
    /(\w+)\s+(?:should|must|can|will)/gi,
    /(login|logout|create|add|edit|update|delete|remove|view|display|show|search|filter|export|import|upload|download|submit|save|cancel|reset|validate|verify)/gi
  ]
  
  const actions: string[] = []
  actionPatterns.forEach(pattern => {
    const matches = text.matchAll(pattern)
    for (const match of matches) {
      const action = match[1] || match[0]
      if (action && action.length > 2) {
        actions.push(action.toLowerCase())
      }
    }
  })
  
  return actions.length > 0 ? [...new Set(actions)] : ['interact']
}

// Generate comprehensive test plan based on analyzed requirements
export function generateTestPlan(requirements: string): string {
  const analyzed = analyzeRequirements(requirements)
  const uniqueFeatures = [...new Set(analyzed.flatMap(r => r.features))]
  const testTypes = [...new Set(analyzed.map(r => r.type))]
  
  const highPriorityReqs = analyzed.filter(r => r.priority === 'High')
  const mediumPriorityReqs = analyzed.filter(r => r.priority === 'Medium')
  const lowPriorityReqs = analyzed.filter(r => r.priority === 'Low')
  
  return `# Test Plan

## 1. Introduction
This test plan outlines the comprehensive testing strategy for the project based on the analyzed requirements. The plan covers ${analyzed.length} identified requirements across ${uniqueFeatures.length} key features.

## 2. Test Scope
Based on requirements analysis, the following areas will be covered:

### Functional Testing
${analyzed.filter(r => r.type === 'functional').length > 0 ? '- Core functionality validation\n- Business logic verification\n- Data validation and processing' : '- Not applicable'}

### User Interface Testing
${analyzed.filter(r => r.type === 'ui').length > 0 ? '- UI/UX validation\n- Layout and responsiveness\n- User interaction flows' : '- Not applicable'}

### Integration Testing
${analyzed.filter(r => r.type === 'integration').length > 0 ? '- API integration\n- Service connectivity\n- Data flow between components' : '- Not applicable'}

### Security Testing
${analyzed.filter(r => r.type === 'security').length > 0 ? '- Authentication and authorization\n- Data security\n- Input validation and sanitization' : '- Not applicable'}

### Performance Testing
${analyzed.filter(r => r.type === 'performance').length > 0 ? '- Response time validation\n- Load handling\n- Resource optimization' : '- Not applicable'}

## 3. Test Objectives
- Verify that all ${analyzed.length} identified requirements are met
- Ensure system functionality works as expected across all features
- Validate user experience and interface elements
- Confirm system stability, security, and reliability
- Test integration points and data flows

## 4. Test Strategy
- **Test Levels**: Unit, Integration, System, Acceptance
- **Test Types**: ${testTypes.join(', ')}
- **Test Approach**: Manual and Automated (where applicable)
- **Priority Distribution**: 
  - High Priority: ${highPriorityReqs.length} requirements
  - Medium Priority: ${mediumPriorityReqs.length} requirements
  - Low Priority: ${lowPriorityReqs.length} requirements

## 5. Requirements Analysis Summary

### High Priority Requirements (${highPriorityReqs.length})
${highPriorityReqs.map((r, idx) => `${idx + 1}. ${r.text}`).join('\n')}

### Medium Priority Requirements (${mediumPriorityReqs.length})
${mediumPriorityReqs.map((r, idx) => `${idx + 1}. ${r.text}`).join('\n')}

${lowPriorityReqs.length > 0 ? `### Low Priority Requirements (${lowPriorityReqs.length})\n${lowPriorityReqs.map((r, idx) => `${idx + 1}. ${r.text}`).join('\n')}` : ''}

## 6. Features to Test
${uniqueFeatures.map((f, idx) => `${idx + 1}. ${f}`).join('\n')}

## 7. Test Deliverables
- Test Plan (this document)
- Test Scenarios (derived from requirements)
- Test Cases (detailed test steps)
- Test Execution Reports
- Defect Reports
- Test Summary Report

## 8. Entry and Exit Criteria

**Entry Criteria:**
- Requirements are documented and analyzed
- Test environment is ready and configured
- Test data is prepared
- Test cases are reviewed and approved

**Exit Criteria:**
- All high-priority test cases are executed
- All critical and high-priority defects are resolved
- Test coverage meets the defined criteria (minimum 80% for high-priority requirements)
- All identified features are validated

## 9. Risk Assessment
- Changes in requirements during testing phase
- Resource availability and timeline constraints
- Technical dependencies and integration complexities
- Data and environment setup challenges
- Scope creep and requirement ambiguities

## 10. Test Schedule
Test planning and execution schedule to be defined based on project timeline and resource availability.

## 11. Approvals
This test plan requires approval from:
- Project Manager
- QA Lead
- Development Lead
- Business Analyst`
}

// Generate test scenarios based on analyzed requirements
export function generateScenarios(requirements: string): TestScenario[] {
  const analyzed = analyzeRequirements(requirements)
  const scenarios: TestScenario[] = []
  
  analyzed.forEach((req, index) => {
    // Create multiple scenarios per requirement if it has multiple actions
    if (req.actions.length > 1) {
      req.actions.forEach((action, actionIdx) => {
        scenarios.push({
          title: `Verify ${action} functionality for ${req.features[0] || 'feature'}`,
          description: `Test Scenario: ${req.text}\n\nThis scenario validates that the system correctly implements the ${action} action as specified in the requirement. The test will verify:\n- ${action} functionality works as expected\n- All related features (${req.features.join(', ')}) are properly integrated\n- User experience meets the requirement specification\n- Error handling is appropriate`,
          priority: req.priority,
          requirementText: req.text,
          feature: req.features[0] || 'General',
        })
      })
    } else {
      scenarios.push({
        title: `Verify ${req.features[0] || 'feature'} requirement: ${req.text.substring(0, 60)}${req.text.length > 60 ? '...' : ''}`,
        description: `Test Scenario: ${req.text}\n\nThis scenario validates that the system correctly implements the specified requirement. The test will verify:\n- Core functionality works as expected\n- All related features (${req.features.join(', ')}) are properly integrated\n- User experience meets the requirement specification\n- Error handling and edge cases are appropriately managed\n\nRequirement Type: ${req.type}\nPriority: ${req.priority}`,
        priority: req.priority,
        requirementText: req.text,
        feature: req.features[0] || 'General',
      })
    }
  })
  
  return scenarios
}

// Generate detailed test cases based on scenarios
export function generateTestCases(scenarios: TestScenario[]): TestCase[] {
  const testCases: TestCase[] = []
  
  scenarios.forEach((scenario, index) => {
    // Extract key information from scenario
    const requirementText = scenario.requirementText
    const actions = extractActions(requirementText)
    const features = scenario.feature
    
    // Generate specific test steps based on the requirement
    const steps = generateTestSteps(requirementText, actions, features)
    
    // Generate expected results based on the requirement
    const expected = generateExpectedResult(requirementText, features)
    
    testCases.push({
      title: `TC-${String(index + 1).padStart(3, '0')}: ${scenario.title}`,
      description: scenario.description,
      steps,
      expected,
      priority: scenario.priority,
      scenarioTitle: scenario.title,
    })
  })
  
  return testCases
}

function generateTestSteps(requirement: string, actions: string[], feature: string): string[] {
  const steps: string[] = []
  const lowerReq = requirement.toLowerCase()
  
  // Common initial steps
  steps.push('Navigate to the application')
  
  // Feature-specific navigation
  if (lowerReq.includes('login') || lowerReq.includes('authenticate')) {
    steps.push('Access the login page')
    steps.push('Enter valid credentials (username/email and password)')
    steps.push('Click on the Login/Submit button')
  } else if (lowerReq.includes('create') || lowerReq.includes('add') || lowerReq.includes('new')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Click on "Create New" or "Add" button')
    steps.push('Fill in all required fields with valid data')
    steps.push('Click on Save/Submit button')
  } else if (lowerReq.includes('edit') || lowerReq.includes('update') || lowerReq.includes('modify')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Select an existing item to edit')
    steps.push('Modify the required fields')
    steps.push('Click on Save/Update button')
  } else if (lowerReq.includes('delete') || lowerReq.includes('remove')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Select an item to delete')
    steps.push('Click on Delete/Remove button')
    steps.push('Confirm the deletion action')
  } else if (lowerReq.includes('view') || lowerReq.includes('display') || lowerReq.includes('show')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Access the view/details page')
  } else if (lowerReq.includes('search') || lowerReq.includes('filter')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Enter search criteria in the search/filter field')
    steps.push('Click on Search/Filter button or press Enter')
  } else if (lowerReq.includes('export') || lowerReq.includes('download')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Select the data to export')
    steps.push('Click on Export/Download button')
    steps.push('Select the export format (if applicable)')
  } else if (lowerReq.includes('upload') || lowerReq.includes('import')) {
    steps.push(`Navigate to the ${feature} section`)
    steps.push('Click on Upload/Import button')
    steps.push('Select the file to upload')
    steps.push('Click on Upload/Import button to confirm')
  } else {
    // Generic steps based on actions
    if (actions.length > 0) {
      actions.forEach(action => {
        if (action === 'login') {
          steps.push('Access the login page and enter credentials')
        } else if (action === 'create' || action === 'add') {
          steps.push(`Navigate to ${feature} and create a new entry`)
        } else if (action === 'view' || action === 'display') {
          steps.push(`Navigate to ${feature} and view the details`)
        } else {
          steps.push(`Perform the ${action} action for ${feature}`)
        }
      })
    } else {
      steps.push(`Access the ${feature} functionality`)
      steps.push('Perform the required action as specified in the requirement')
    }
  }
  
  // Common verification steps
  steps.push('Verify the system response')
  steps.push('Check that the action completed successfully')
  steps.push('Validate that all expected outcomes are met')
  
  return steps
}

function generateExpectedResult(requirement: string, feature: string): string {
  const lowerReq = requirement.toLowerCase()
  
  if (lowerReq.includes('login') || lowerReq.includes('authenticate')) {
    return 'User should be successfully logged in and redirected to the dashboard/home page. Session should be established and user should have access to authorized features.'
  } else if (lowerReq.includes('create') || lowerReq.includes('add')) {
    return `The new ${feature} should be created successfully. The system should display a success message and the new item should appear in the list. All entered data should be saved correctly.`
  } else if (lowerReq.includes('edit') || lowerReq.includes('update')) {
    return `The ${feature} should be updated successfully. Changes should be saved and reflected immediately. A success message should be displayed.`
  } else if (lowerReq.includes('delete') || lowerReq.includes('remove')) {
    return `The ${feature} should be deleted successfully. The item should be removed from the list. A confirmation message should be displayed.`
  } else if (lowerReq.includes('view') || lowerReq.includes('display')) {
    return `The ${feature} details should be displayed correctly. All relevant information should be visible and properly formatted.`
  } else if (lowerReq.includes('search') || lowerReq.includes('filter')) {
    return 'Search results should be displayed based on the entered criteria. Results should be relevant and accurate. No errors should occur during the search operation.'
  } else if (lowerReq.includes('export') || lowerReq.includes('download')) {
    return 'The data should be exported/downloaded successfully in the selected format. The file should be complete and contain all expected data.'
  } else if (lowerReq.includes('upload') || lowerReq.includes('import')) {
    return 'The file should be uploaded/imported successfully. The system should process the file and display a success message. Data should be imported correctly.'
  } else if (lowerReq.includes('validate') || lowerReq.includes('verify')) {
    return 'The system should validate the input correctly. Appropriate error messages should be displayed for invalid data. Valid data should be accepted.'
  } else {
    return `The system should behave according to the requirement specification: "${requirement}". All expected outcomes should be met without errors. The ${feature} functionality should work as intended and provide a positive user experience.`
  }
}

// Export the analyzed requirements for potential future use
export function getAnalyzedRequirements(requirements: string): Requirement[] {
  return analyzeRequirements(requirements)
}

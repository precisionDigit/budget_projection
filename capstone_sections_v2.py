# capstone_sections_v2.py — Sections 1-10 updated with ALL advisor corrections
# Loaded by build_capstone_v2.py via exec()

# ════════════════════════════════════════════════════════════════
# 1. INTRODUCTION
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('1. INTRODUCTION', level=1)

doc.add_heading('1.1 Purpose of the Capstone', level=2)
nrm('The International University of Grand-Bassam (IUGB) requires its students to complete a capstone project as a requirement for the Bachelor degree in the different fields taught at IUGB. Students majoring in Computer Science must decide the field or sector they wish to focus on, such as web application development, database application development, network application development, or networking design.')
nrm('I chose web application development as it aligns with both my professional goals and my interest in building interactive digital solutions that solve real-world problems. During my internship at the Direction des Syst\u00e8mes d\'Information Budg\u00e9taire \u2014 DSIB (Directorate of Budget Information Systems) within the Direction G\u00e9n\u00e9rale du Budget et des Finances \u2014 DGBF (General Directorate of Budget and Finance), I identified an opportunity to apply modern web technologies and artificial intelligence to improve the budget revenue projection process in C\u00f4te d\'Ivoire.')

doc.add_heading('1.2 About the Host Institution', level=2)
nrm('The DGBF (Direction G\u00e9n\u00e9rale du Budget et des Finances \u2014 General Directorate of Budget and Finance) is the central government body in C\u00f4te d\'Ivoire responsible for preparing, executing, and monitoring the state budget. Within the DGBF, the DSIB (Direction des Syst\u00e8mes d\'Information Budg\u00e9taire \u2014 Directorate of Budget Information Systems) is the department in charge of all information systems related to the national budget process. The DSIB designs, develops, deploys, and maintains the IT solutions used across the DGBF. It ensures that budget data flows securely between the various directorates and external agencies, and it supports the modernization of budget management through digital transformation.')
nrm('The DPSB (Direction des Politiques Budg\u00e9taires et de Synth\u00e8se \u2014 Directorate of Budgetary Policies and Synthesis) is another key directorate within the DGBF. The DPSB is responsible for formulating budgetary policy, coordinating the revenue projection process with the revenue collection agencies (r\u00e9gies financi\u00e8res), and consolidating all projections into the DPBEP (Document de Programmation Budg\u00e9taire et \u00c9conomique Pluriannuelle \u2014 Multi-Year Budget and Economic Programming Document).')

doc.add_heading('1.3 Budget Revenue Projection: The Need for Artificial Intelligence', level=2)
nrm('Budget revenue projection is the process of estimating future government revenues based on historical data, economic indicators, and expert judgment. In the current context of increasing data availability and computational power, Artificial Intelligence (AI) presents a significant opportunity to enhance this process.')
nrm('Why use AI for budget revenue projection?')
blt('Historical revenue data spanning multiple years follows temporal patterns (trends, seasonality, cyclical variations) that are well-suited for statistical time series analysis.')
blt('Exogenous economic factors (GDP growth, inflation, rainfall indices, trade volumes) directly influence revenue categories, and AI models can capture these complex relationships automatically.')
blt('Manual projection methods, while valuable for expert insight, are time-consuming, subjective, and difficult to reproduce consistently across multiple agencies.')
blt('AI provides quantitative reliability scores for each projection, enabling decision-makers to assess the confidence level of forecasts objectively.')
nrm('The AI component of the system is designed to analyze historical revenue data together with external influencing factors to generate statistically grounded projections for future years. It also provides reliability indicators and automated observations that help analysts understand and validate the forecasts before final submission.')

doc.add_heading('1.4 The Budget Framework Process (Cadrage Budg\u00e9taire)', level=2)
nrm('The budget framework process, known as the cadrage budg\u00e9taire, is the central mechanism through which the Government of C\u00f4te d\'Ivoire plans its future revenue projections. It follows a well-defined workflow:')

nrm('Step 1: Macroeconomic Framework Transmission', bold=True)
nrm('The Ministry of Economy and Finance produces a macroeconomic framework document containing key indicators such as GDP growth forecasts, inflation projections, exchange rates, and other economic variables for the upcoming budget period. This document is transmitted to the DGBF and specifically to the DPSB.')

nrm('Step 2: Framework Creation (Cadrage)', bold=True)
nrm('The DPSB creates a budget framework (cadrage) with the following characteristics:')
blt('Name: The cadrage is named according to the budget exercise and period it covers (e.g., "Cadrage DPBEP 2026\u20132030")')
blt('Period: The cadrage specifies the projection horizon, typically 5 years (e.g., 2026 to 2030)')
blt('Calendar: The cadrage includes a timeline with deadlines for each phase (data submission, review, consolidation, validation)')
blt('Status: Initially set to EN_ELABORATION (under development)')

nrm('Step 3: Distribution to Revenue Authorities (R\u00e9gies Financi\u00e8res)', bold=True)
nrm('The DPSB distributes the cadrage document to the revenue collection agencies:')
blt('DGI \u2014 Direction G\u00e9n\u00e9rale des Imp\u00f4ts (General Directorate of Taxes)')
blt('DGD \u2014 Direction G\u00e9n\u00e9rale des Douanes (General Directorate of Customs)')
blt('DGT \u2014 Direction G\u00e9n\u00e9rale du Tr\u00e9sor (General Directorate of Treasury)')
blt('Other revenue agencies as applicable')
nrm('Each r\u00e9gie is instructed to fill in the previous (historical) revenue data and current year data for their budget categories, and to provide projections for the future years to determine the future revenue estimates.')

nrm('Step 4: Data Submission', bold=True)
nrm('Each r\u00e9gie fills in the framework document with their historical data, current data, and projected values, and sends back the completed framework document to the DPSB within the specified deadline.')

nrm('Step 5: Consolidation', bold=True)
nrm('The DPSB receives the filled framework documents from all r\u00e9gies and consolidates all they receive into one unified document. This consolidated document forms the basis for the DPBEP, which is presented to the Government and Parliament.')

nrm('[INSERT WORKFLOW DIAGRAM HERE \u2014 A flowchart showing the 5 steps: Ministry \u2192 DPSB creates cadrage \u2192 Distribution to R\u00e9gies \u2192 R\u00e9gies fill & return \u2192 DPSB consolidates]', italic=True)

doc.add_heading('1.5 Document Organization', level=2)
nrm('This document is organized as follows:')
blt('Section 1: Introduction, background information, host institution, and the need for AI')
blt('Section 2: Motivation behind the development of the system')
blt('Section 3: Detailed description of the problem')
blt('Section 4: Analysis and solution approach including the offered service and requirements')
blt('Section 5: Data solutions including data dictionary and data models')
blt('Section 6: Architecture and overall solution design')
blt('Section 7: Build and development process with code examples')
blt('Section 8: Results and screenshots of the implemented system')
blt('Section 9: Conclusion and future work')

# ════════════════════════════════════════════════════════════════
# 2. MOTIVATION
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('2. MOTIVATION', level=1)
nrm('The public finance sector in C\u00f4te d\'Ivoire is undergoing a gradual digital transformation. During my internship at the DSIB (Direction des Syst\u00e8mes d\'Information Budg\u00e9taire), I observed several key challenges that motivated this project:')
blt('Manual projection process: Budget revenue projections relied heavily on spreadsheets and the personal expertise of agents, making the process time-consuming and inconsistent.')
blt('Lack of automated analysis: There was no system capable of automatically analyzing historical revenue data and producing projections based on statistical models.')
blt('Insufficient data structuring: The existing data model did not sufficiently detail revenue categories, their associated factors, or the hypotheses used for projections.')
blt('No scenario simulation capability: The existing methods did not allow analysts to easily simulate different budget scenarios by adjusting projection factors.')
blt('Limited consolidation tools: Aggregating projections from multiple financial agencies into a unified view was a cumbersome manual process.')
nrm('These observations, combined with my background in computer science and my interest in applying AI to practical problems, motivated me to develop a comprehensive web-based system that addresses these challenges.')

# ════════════════════════════════════════════════════════════════
# 3. DETAILED DESCRIPTION OF THE PROBLEM
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('3. DETAILED DESCRIPTION OF THE PROBLEM', level=1)

doc.add_heading('3.1 Problem Description', level=2)
nrm('Projecting budget revenues is a major challenge in public finance management. Within the DGBF, this activity primarily involves the DPSB (Direction des Politiques Budg\u00e9taires et de Synth\u00e8se), working closely with the various r\u00e9gies financi\u00e8res. The current process works as follows:')
blt('The DGBF receives a macroeconomic framework document from the Ministry of Economy and Planning, containing GDP growth projections, inflation estimates, and other economic indicators.')
blt('The DPSB transmits this framework data to the revenue authorities: DGI (Direction G\u00e9n\u00e9rale des Imp\u00f4ts), DGD (Direction G\u00e9n\u00e9rale des Douanes), DGT (Direction G\u00e9n\u00e9rale du Tr\u00e9sor), etc.')
blt('Each authority manually updates their revenue projections using available data and personal expertise.')
blt('The projections are returned to the DPSB, which consolidates them manually into a single document.')
nrm('The main issues identified are:')
blt('Lack of automation: Most projection work is done manually, making it slow and error-prone.')
blt('Insufficient data traceability: No formal mechanism to track which factors led to specific projection values.')
blt('No standardized methodology: Different agencies may use different approaches, leading to inconsistencies.')
blt('Limited historical analysis: Current tools do not leverage historical data systematically.')

doc.add_heading('3.2 Scope and Objectives', level=2)
nrm('The scope focuses exclusively on budget revenue projections. The objectives are:')
blt('Develop a web application that automates budget revenue projections using AI and statistical models.')
blt('Implement a structured data model for exercises, frameworks, categories, factors, and hypotheses.')
blt('Provide role-based access control for Administrator, Analyste R\u00e9gie, and Agent Central.')
blt('Enable analysts to generate projections, review AI predictions, and manually adjust values.')
blt('Allow central agents to consolidate projections from multiple agencies.')
blt('Provide interactive dashboards and visualizations for data analysis.')

doc.add_heading('3.3 Target Audience', level=2)
blt('Administrator: Manages reference data and configures the system.')
blt('Analyste R\u00e9gie: Manages projection factors, generates AI-driven projections for their assigned agency.')
blt('Agent Central: Consolidates projections from all agencies, views unified dashboards.')

doc.add_heading('3.4 Expected Outcome', level=2)
blt('Improved accuracy through AI-driven projections based on historical data analysis.')
blt('Increased efficiency via automated projection generation.')
blt('Better traceability: every projection linked to specific factors and hypotheses.')
blt('Scenario simulation: analysts can adjust factors and see impact on projections.')
blt('Centralized management: all projection data in a single system.')

# ════════════════════════════════════════════════════════════════
# 4. ANALYSIS AND SOLUTION APPROACH
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('4. ANALYSIS AND SOLUTION APPROACH', level=1)

# 4.1 Offered Service (BEFORE functional requirements per advisor)
doc.add_heading('4.1 Offered Service', level=2)
nrm('The system offers the following services to its users:')
nrm('For the DPSB (Central Administration):', bold=True)
blt('Centralized management of budget exercises and frameworks (cadrage)')
blt('Automated consolidation of revenue projections from all r\u00e9gies into a single view')
blt('Interactive dashboards with graphs and KPIs showing historical trends and future projections')
blt('Configuration of projection horizons and framework parameters')
blt('User account management with role-based access control')
nrm('For the R\u00e9gies Financi\u00e8res (Revenue Authorities):', bold=True)
blt('AI-powered automatic projection of future revenues using historical data and exogenous factors')
blt('Ability to define and manage exogenous factors (e.g., GDP, inflation, rainfall) that influence revenue categories')
blt('Manual override capability: analysts can enter their own projected values when they disagree with the AI estimate')
blt('Reliability scoring: each AI projection comes with a confidence percentage and auto-generated observations')
blt('Historical data management for past revenue records')
nrm('For All Users:', bold=True)
blt('Secure authentication with role-based access (Administrator, Analyste R\u00e9gie, Agent Central)')
blt('Interactive dashboard with visualizations: bar charts for historical data, line charts for projections, pie charts for r\u00e9gie distribution')
blt('Data export capabilities for reporting purposes')

# 4.2 Data Visualizations (BEFORE technologies per advisor)
doc.add_heading('4.2 Data Visualizations', level=2)
nrm('The system provides the following data visualization capabilities to support decision-making:')
nrm('4.2.1 Dashboard Overview', bold=True)
blt('Combined Bar + Line Chart: Displays historical revenue amounts as bars (2015\u20132025) alongside projected revenues as a line (2026\u20132030) for the selected budget rubrique.')
blt('Pie Chart: Shows the proportional distribution of projected revenues across all r\u00e9gies (DGI, DGD, DGT, etc.) for a selected projection year.')
blt('Trend Analysis Chart: Displays year-over-year growth rates for selected rubriques.')
blt('KPI Cards: Total projected revenue, average annual growth rate, number of rubriques with high reliability scores, and number of rubriques pending manual review.')
nrm('4.2.2 Projection Detail View', bold=True)
blt('Historical vs. Projected comparison chart with confidence intervals')
blt('Reliability score gauge showing the AI confidence level (0\u2013100%)')
blt('Factor influence visualization showing how each exogenous factor impacts the projection')
nrm('4.2.3 Consolidation View', bold=True)
blt('Summary table with all r\u00e9gies and their projected totals per year')
blt('Stacked bar chart comparing contributions from each r\u00e9gie to the total revenue per year')

# 4.3 Functional Requirements (WITHOUT the solution per advisor)
doc.add_heading('4.3 Functional Requirements', level=2)

nrm('4.3.1 User Authentication and Access Control', bold=True)
blt('FR1 - The system shall allow users to authenticate using a unique email and password.')
blt('FR2 - The system shall restrict access to functionalities based on user role.')
blt('FR3 - The system shall manage user sessions securely with token-based authentication.')
blt('FR4 - The administrator shall be able to create, modify, and delete user accounts.')

nrm('4.3.2 Budget Exercise Management', bold=True)
blt('FR5 - The system shall allow creation of budget exercises with a code and label.')
blt('FR6 - The system shall list all budget exercises.')
blt('FR7 - The system shall allow updating existing exercises.')
blt('FR8 - The system shall allow deleting exercises.')

nrm('4.3.3 Budget Framework (Cadrage) Management', bold=True)
blt('FR9 - The system shall allow creation of frameworks linked to exercises.')
blt('FR10 - The system shall allow configuration of the projection horizon (number of years).')
blt('FR11 - The system shall manage framework status (under development / closed).')
blt('FR12 - The system shall notify analysts when a framework is available.')

nrm('4.3.4 Revenue Category (Rubrique) Management', bold=True)
blt('FR13 - The system shall allow creation of categories with code, label, and type.')
blt('FR14 - The system shall support hierarchical parent-child category structures.')
blt('FR15 - The system shall assign each category to a financial agency.')

nrm('4.3.5 Projection Factor Management', bold=True)
blt('FR16 - The system shall allow definition of factors with code, label, and unit of measurement.')
blt('FR17 - The system shall allow linking factors to specific revenue categories.')
blt('FR18 - The system shall allow entry of historical and projected factor values by year.')

nrm('4.3.6 AI Projection Generation', bold=True)
blt('FR19 - The system shall generate revenue projections automatically using AI models.')
blt('FR20 - The system shall incorporate exogenous factors into projections.')
blt('FR21 - The system shall display reliability scores and observations for each projection.')
blt('FR22 - The system shall allow manual override of projected values.')

nrm('4.3.7 Consolidation and Reporting', bold=True)
blt('FR23 - The system shall provide a consolidated view of projections across all agencies.')
blt('FR24 - The system shall provide interactive dashboards with charts showing historical and projected data.')
blt('FR25 - The system shall allow export of projection data for reporting.')

# 4.4 Access Role Matrix
doc.add_heading('4.4 Access Role Matrix', level=2)
nrm('The following table defines the access permissions for each user role across the system\'s functional modules:')
tbl(['Module / Feature', 'ADMINISTRATEUR', 'ANALYSTE REGIE', 'AGENT CENTRAL'],
[
    ['Dashboard', 'No', 'Yes (own r\u00e9gie)', 'Yes (all r\u00e9gies)'],
    ['Budget Exercises (CRUD)', 'Yes', 'No', 'No'],
    ['Cadrage (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Type Rubrique (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['R\u00e9gie (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Rubrique (CRUD)', 'Yes', 'Read only', 'Read only'],
    ['Facteur (CRUD)', 'Yes', 'Yes (own r\u00e9gie)', 'Read only'],
    ['Facteur Valeur (CRUD)', 'Yes', 'Yes (own r\u00e9gie)', 'Read only'],
    ['Recette Historique', 'Yes', 'Yes (own r\u00e9gie)', 'No'],
    ['Generate AI Projection', 'No', 'Yes (own r\u00e9gie)', 'No'],
    ['Manual Override (Saisie)', 'No', 'Yes (own r\u00e9gie)', 'No'],
    ['Consolidation View', 'No', 'No', 'Yes'],
    ['User Management', 'Yes', 'No', 'No'],
    ['Set Projection Horizon', 'Yes', 'No', 'No'],
])

# 4.5 Security Requirements (expanded per advisor)
doc.add_heading('4.5 Security Requirements', level=2)

nrm('4.5.1 Authentication', bold=True)
blt('Users authenticate via email and password through a secure login endpoint.')
blt('Passwords are hashed before storage in the database.')
blt('Session management is handled through token-based authentication with expiration.')
blt('Failed login attempts return generic error messages to prevent user enumeration.')

nrm('4.5.2 Authorization', bold=True)
blt('Role-Based Access Control (RBAC) with three roles: ADMINISTRATEUR, ANALYSTE_REGIE, AGENT_CENTRAL.')
blt('Each API endpoint is protected with role checks at the backend level.')
blt('Frontend routes are protected against unauthorized access.')
blt('An Analyste R\u00e9gie can only access data belonging to their assigned r\u00e9gie (data isolation).')

nrm('4.5.3 Encryption', bold=True)
blt('Passwords at rest: One-way hash encryption (BCrypt, 60-character hash output, cost factor 10).')
blt('Data in transit: HTTPS (TLS 1.2+) for production deployment.')
blt('Authentication tokens: Signed using HMAC-SHA256 algorithm with a server-side secret key.')
blt('Database connection: Internal Docker network, not exposed to external access.')

nrm('4.5.4 Data Integrity', bold=True)
blt('Input validation at both frontend (form validation) and backend (annotation-based validation).')
blt('Required fields enforce non-null values in the database (non-null constraint).')
blt('Optional fields accept null values (nullable).')
blt('Referential integrity between related tables through foreign key constraints.')
blt('Unique constraints on critical fields (email for users, code for entities).')

# 4.6 Use Case Summary
doc.add_heading('4.6 Use Case Summary', level=2)
tbl(['UC','Use Case','Actor','Description'],
[['UC1','Manage Budget Exercises','Administrator','Create, read, update, delete budget exercises'],
['UC2','Define Budget Frameworks','Administrator','Create frameworks, set horizon and period'],
['UC3','Manage Financial Agencies','Administrator','Create and manage financial agency records'],
['UC4','Manage Revenue Categories','Administrator','Create categories with hierarchy support'],
['UC5','Manage Users','Administrator','Create and manage user accounts with roles'],
['UC6','Define Projection Factors','Analyste R\u00e9gie','Define external factors affecting revenue'],
['UC7','Enter Factor Values','Analyste R\u00e9gie','Enter factor value data by year'],
['UC8','Generate AI Projections','Analyste R\u00e9gie','Trigger AI-based projection generation'],
['UC9','Adjust Projected Values','Analyste R\u00e9gie','Manually override AI-projected values'],
['UC10','Consolidate Projections','Agent Central','View cross-agency consolidated projections'],
['UC11','View Dashboard','All Users','View charts, KPIs, and trends'],
['UC12','Notify Framework','Admin/Agent','Notify framework availability to analysts']])

# ════════════════════════════════════════════════════════════════
# 5. DATA SOLUTIONS (NEW section per advisor — after use cases)
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('5. DATA SOLUTIONS', level=1)

# 5.1 Data Dictionary (field + description ONLY, no PK/FK/solution)
doc.add_heading('5.1 Data Dictionary', level=2)
nrm('The data dictionary describes each data field used in the system, its purpose, and how it is used. Required fields must always have a value; optional fields may be left empty.')

nrm('Exercice Budg\u00e9taire (Budget Exercise)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the budget exercise'],
['code', 'Short code for the exercise (e.g., "EX-2026")'],
['libelle', 'Year label of the exercise (e.g., 2026)'],
['statut', 'Current status of the exercise: under development or closed']])
doc.add_paragraph()

nrm('Cadrage (Budget Framework)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the budget framework'],
['code', 'Short code for the framework'],
['libelle', 'Full name of the framework (e.g., "Cadrage DPBEP 2026-2030")'],
['statut', 'Current status: under development or closed'],
['horizon', 'Number of projection years']])
doc.add_paragraph()

nrm('Rubrique (Revenue Category)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the revenue category'],
['code', 'Short code for the category'],
['libelle', 'Full label of the revenue category'],
['parent', 'Reference to the parent category for hierarchical organization']])
doc.add_paragraph()

nrm('Type Rubrique (Category Type)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the category type'],
['code', 'Type code'],
['libelle', 'Type label (e.g., "Recettes fiscales")']])
doc.add_paragraph()

nrm('R\u00e9gie (Financial Agency)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the financial agency'],
['code', 'Agency code (e.g., "DGI")'],
['libelle', 'Full name of the agency']])
doc.add_paragraph()

nrm('Facteur (Exogenous Factor)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the factor'],
['code', 'Unique factor code'],
['libelle', 'Factor label (e.g., "PIB nominal")'],
['unite_de_mesure', 'Measurement unit (e.g., "Milliards FCFA", "Pourcentage")']])
doc.add_paragraph()

nrm('Facteur Valeur (Factor Value)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the factor value entry'],
['index_annee', 'Year index within the framework (1, 2, 3...)'],
['annee', 'Absolute year value (e.g., 2027)'],
['valeur', 'Numeric value of the factor for the given year']])
doc.add_paragraph()

nrm('Hypoth\u00e8se (Projection Hypothesis)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the hypothesis'],
['valeur_projetee', 'AI-computed projected revenue amount'],
['valeur_projetee_saisie', 'Manually entered projected value by the analyst (overrides AI value)'],
['valeur_realisee', 'Actual realized revenue after the year ends'],
['ecart', 'Deviation between projected and realized values'],
['index_annee', 'Year index within the projection (1, 2, 3...)'],
['annee', 'Absolute year (e.g., 2027)'],
['statut', 'Current status: projected, manually entered, or pending'],
['fiabilite', 'AI reliability score as a percentage (0-100)'],
['observations', 'AI-generated textual observations about the projection'],
['montant_consolide', 'Final consolidated amount after central review']])
doc.add_paragraph()

nrm('Recette Historique (Historical Revenue)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the historical revenue record'],
['annee', 'Year of the historical revenue (e.g., 2020)'],
['montant', 'Revenue amount in FCFA']])
doc.add_paragraph()

nrm('Utilisateur (System User)', bold=True)
tbl(['Field', 'Description'],
[['id', 'Unique identifier of the user account'],
['nom', 'Last name of the user'],
['prenoms', 'First name(s) of the user'],
['email', 'Email address used for login'],
['password', 'Encrypted password'],
['role', 'User role: Administrator, Analyst, or Central Agent'],
['created_at', 'Account creation timestamp']])

# 5.2 Data Model (MCD, SAT, MLDR)
doc.add_heading('5.2 Conceptual Data Model (MCD)', level=2)
nrm('[INSERT MCD DIAGRAM HERE \u2014 Use the draw.io file mcd_budget.xml to generate the image]', italic=True)
nrm('The Conceptual Data Model (MCD) follows the MERISE methodology and represents the entities, their attributes, and the relationships between them with cardinalities.')

doc.add_heading('5.3 Theoretical Access Structure (SAT)', level=2)
nrm('[INSERT SAT DIAGRAM HERE \u2014 Use the draw.io file sat_budget.xml to generate the image]', italic=True)
nrm('The Theoretical Access Structure illustrates the logical data access paths between entities, showing navigation from one entity to another with estimated data volumes.')

doc.add_heading('5.4 Relational Logical Data Model (MLDR)', level=2)
nrm('The MLDR translates the conceptual model into relational tables. Primary keys are underlined, and foreign keys are prefixed with #:')
nrm('EXERCICE_BUDGETAIRE (id, code, libelle, statut)')
nrm('CADRAGE (id, code, libelle, statut, horizon, #id_exercice)')
nrm('TYPE_RUBRIQUE (id, code, libelle)')
nrm('REGIE (id, code, libelle)')
nrm('RUBRIQUE (id, code, libelle, parent, #id_cadrage, #id_type_rubrique, #id_regie)')
nrm('FACTEUR (id, code, libelle, unite_de_mesure)')
nrm('FACTEUR_VALEUR (id, index_annee, annee, valeur, #id_facteur, #id_rubrique, #id_annee)')
nrm('HYPOTHESE (id, valeur_projetee, valeur_projetee_saisie, valeur_realisee, ecart, index_annee, annee, statut, fiabilite, observations, montant_consolide, #id_rubrique)')
nrm('RECETTE_HISTORIQUE (id, annee, montant, #id_rubrique)')
nrm('UTILISATEUR (id, nom, prenoms, email, password, role, created_at, #id_regie)')

# ════════════════════════════════════════════════════════════════
# 6. ARCHITECTURE AND OVERALL SOLUTION
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('6. ARCHITECTURE AND OVERALL SOLUTION', level=1)

doc.add_heading('6.1 Functional Architecture', level=2)
nrm('The system is organized into the following functional modules:')
nrm('Module 1: Authentication and User Management', bold=True)
blt('User login, token generation, user CRUD, role assignment, agency assignment')
nrm('Module 2: Reference Data Management', bold=True)
blt('Budget exercise, cadrage, rubrique, type rubrique, and r\u00e9gie CRUD operations')
nrm('Module 3: Projection Data Management', bold=True)
blt('Factor definition, factor value entry, historical revenue data management')
nrm('Module 4: AI Projection Engine', bold=True)
blt('Automatic projection generation, exogenous variable integration, reliability scoring, observations')
nrm('Module 5: Analyst Workspace', bold=True)
blt('View projections per rubrique, manual override (saisie), validate or clear entries')
nrm('Module 6: Consolidation', bold=True)
blt('Aggregated view across all r\u00e9gies, summary tables, status tracking')
nrm('Module 7: Dashboard and Visualization', bold=True)
blt('Interactive charts (bar, line, pie), KPI cards, filtering by rubrique/r\u00e9gie/year')
nrm('[INSERT FUNCTIONAL ARCHITECTURE DIAGRAM HERE]', italic=True)

doc.add_heading('6.2 Infrastructure Architecture', level=2)
nrm('The system is composed of four independent services communicating over HTTP and JDBC protocols:')
tbl(['Component', 'Technology', 'Port', 'Role'],
[
    ['Frontend', 'React 18 + Vite', '5173', 'User interface (SPA)'],
    ['Backend API', 'Java 17 + Quarkus 3.x', '8081', 'Business logic, REST API, authentication'],
    ['AI Service', 'Python 3 + FastAPI', '8000', 'Revenue projection (time series models)'],
    ['Database', 'MySQL 8.0', '3307', 'Data persistence (Docker container)'],
    ['DB Admin', 'Adminer', '8080', 'Database administration interface'],
])
nrm('[INSERT INFRASTRUCTURE ARCHITECTURE DIAGRAM HERE]', italic=True)

doc.add_heading('6.3 Technology Stack', level=2)
tbl(['Layer','Technology','Purpose'],
[['Frontend','React 18 + TypeScript','UI framework'],['Frontend','PrimeReact + PrimeFlex','Component library'],['Frontend','Axios','HTTP client'],['Frontend','Chart.js','Data visualization'],['Backend','Java 17','Programming language'],['Backend','Quarkus 3.x','Application framework'],['Backend','Hibernate ORM (Panache)','Database ORM'],['Database','MySQL 8.0','Relational database'],['Database','Docker','Container platform'],['AI','Python 3.x + FastAPI','AI service framework'],['AI','Statsmodels (SARIMAX)','Statistical forecasting'],['AI','Prophet (Meta)','Alternative forecasting']])

# ════════════════════════════════════════════════════════════════
# 7. BUILD AND DEVELOPMENT
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('7. BUILD AND DEVELOPMENT', level=1)

doc.add_heading('7.1 Docker Setup', level=2)
nrm('The database infrastructure uses Docker containers:')
code('''> docker pull mysql:8.0
> docker run --name mysql-budget -e MYSQL_ROOT_PASSWORD=root -p 3307:3306 -d mysql:8.0
> docker run --name adminer-budget -p 8080:8080 --link mysql-budget:db -d adminer''')
nrm('Once started, the database is accessible on port 3307, and Adminer at http://localhost:8080.')

doc.add_heading('7.2 Backend Implementation', level=2)
nrm('The Quarkus backend project was initialized using the official starter at https://quarkus.io. It is launched with:')
code('> mvn quarkus:dev')

doc.add_heading('7.2.1 Entity Model Example (Cadrage.java)', level=3)
code('''@Entity
@Table(name = "CADRAGE")
public class Cadrage extends BaseUuidEntity {
    @Size(max = 10)
    @Column(name = "code", nullable = false, length = 10)
    public String code;

    @Column(name = "libelle", nullable = false)
    public String libelle;

    @ManyToOne(optional = false)
    @JoinColumn(name = "id_exercice", nullable = false)
    public ExerciceBudgetaire exercice;

    @Column(name = "statut", length = 20)
    public String statut;    // EN_ELABORATION or FERME

    @Column(name = "horizon")
    public Integer horizon;  // Projection years
}''')

doc.add_heading('7.2.2 REST API Example (AdminResource.java)', level=3)
code('''@Path("/api/admin")
@Consumes(MediaType.APPLICATION_JSON)
@Produces(MediaType.APPLICATION_JSON)
public class AdminResource {
    @Inject AdminService service;

    @POST @Path("/exercices")
    public ExerciceBudgetaire createExercice(ExerciceBudgetaire e) {
        return service.createExercice(e);
    }

    @GET @Path("/exercices")
    public List<ExerciceBudgetaire> listExercices() {
        return service.listExercices();
    }

    @PUT @Path("/exercices/{id}")
    public ExerciceBudgetaire updateExercice(@PathParam("id") String id, ExerciceBudgetaire e) {
        return service.updateExercice(id, e);
    }

    @DELETE @Path("/exercices/{id}")
    public Response deleteExercice(@PathParam("id") String id) {
        service.deleteExercice(id);
        return Response.noContent().build();
    }
    // Similar endpoints for /cadrages, /regies, /types-rubriques, /utilisateurs
}''')

doc.add_heading('7.2.3 Database Configuration', level=3)
code('''quarkus.datasource.db-kind=mysql
quarkus.datasource.jdbc.url=jdbc:mysql://localhost:3307/budget_projection
quarkus.datasource.username=root
quarkus.datasource.password=root
quarkus.hibernate-orm.database.generation=update''')

doc.add_heading('7.3 AI Service Implementation', level=2)
nrm('The AI microservice uses Python and FastAPI. Two forecasting models are available:')
blt('SARIMAX (Seasonal AutoRegressive Integrated Moving Average with eXogenous variables): A statistical model from the Statsmodels library that captures temporal patterns and incorporates external factors.')
blt('Prophet: A forecasting model developed by Meta (Facebook) designed for business time series with strong seasonal effects.')
nrm('The service is started with:')
code('> uvicorn main:app --host 0.0.0.0 --port 8000')

doc.add_heading('7.3.1 Prediction API Models', level=3)
code('''class PredictRequest(BaseModel):
    modelType: str = Field(default="PROPHET")  # PROPHET | STATSMODELS
    y: List[SeriePoint]                        # Historical series
    exogenous: Optional[Dict[str, List[SeriePoint]]] = None
    horizon: int = Field(default=5, ge=1, le=30)
    futureExogenous: Optional[Dict[str, List[SeriePoint]]] = None

class ForecastPoint(BaseModel):
    ds: str              # Date
    yhat: float          # Predicted value
    fiabilite: float     # Reliability percentage (0-100)
    observations: str    # AI-generated observations''')

doc.add_heading('7.3.2 SARIMAX Forecasting Logic', level=3)
nrm('The SARIMAX model adapts its configuration based on available data:')
blt('Without exogenous factors: uses a simple drift model for baseline projection.')
blt('With exogenous factors: uses a higher-order model to capture correlations with external variables.')
blt('Includes automatic sanity checks and fallback to simpler models if predictions diverge.')
code('''# Adaptive order selection
if has_factors:
    order = (1, 1, 1)
else:
    order = (0, 1, 0)

model = sm.tsa.SARIMAX(y, order=order, trend='c', exog=exog,
    enforce_stationarity=False, enforce_invertibility=False)
res = model.fit(disp=False)
forecast_res = res.get_forecast(steps=horizon, exog=exog_future)

# Reliability calculation
fiabilite = (1 - (upper - lower) / abs(yhat)) * 100''')

doc.add_heading('7.4 Frontend Implementation', level=2)
nrm('The frontend uses React Router with role-based route protection:')
code('''<Routes>
  <Route path="/login" element={<PublicRoute><LoginPage /></PublicRoute>} />
  <Route path="/" element={<ProtectedRoute><Layout /></ProtectedRoute>}>
    <Route path="dashboard" element={<DashboardPage />} />
    <Route path="projection-regie" element={
      <RoleProtectedRoute allowedRoles={['ANALYSTE_REGIE']}>
        <ProjectionRegiePage />
      </RoleProtectedRoute>
    } />
    <Route path="consolidation" element={
      <RoleProtectedRoute allowedRoles={['AGENT_CENTRAL']}>
        <ConsolidationPage />
      </RoleProtectedRoute>
    } />
  </Route>
</Routes>''')

doc.add_heading('7.4.1 Frontend Pages', level=3)
tbl(['Page','Description','Access'],
[['LoginPage','User authentication','Public'],
['DashboardPage','Charts and KPIs overview','All users'],
['ExerciceBudgetairePage','Budget exercise management','Administrator'],
['CadragePage','Budget framework management','Administrator'],
['RubriquePage','Revenue category management','Admin, Analyste'],
['FacteurPage','Projection factor management','Analyste R\u00e9gie'],
['FacteurValeurPage','Factor value entry by year','Analyste R\u00e9gie'],
['ProjectionRegiePage','AI projection generation','Analyste R\u00e9gie'],
['ConsultationRubriquesPage','Browse rubriques','All users'],
['ConsolidationPage','Cross-agency consolidation','Agent Central'],
['UtilisateurPage','User account management','Administrator']])

# ════════════════════════════════════════════════════════════════
# 8. RESULTS
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('8. RESULTS', level=1)
nrm('The system was successfully developed and tested with real budget revenue data from 2015 to 2025, with projections generated for 2026 to 2030.')
nrm('[Note: Insert screenshots of each screen here using Word\'s Insert > Picture feature.]', italic=True)

doc.add_heading('8.1 Login Page', level=2)
nrm('A clean authentication form with email/password fields, application logo, and role-based redirection after login.')

doc.add_heading('8.2 Dashboard', level=2)
nrm('The dashboard displays combined bar and line charts showing historical amounts (bars) and projected values (line) over time, KPIs for total projected revenue and growth rate, a pie chart for revenue distribution by agency, and a trend comparison chart for individual rubriques. Users can select different rubriques to update charts interactively.')

doc.add_heading('8.3 Budget Exercise Management', level=2)
nrm('A data table listing exercises with code and label. The Administrator can add, edit, and delete exercises using dialog forms. The interface uses PrimeReact DataTable with sorting, filtering, and pagination.')

doc.add_heading('8.4 Budget Framework Management', level=2)
nrm('Each framework is linked to an exercise and has a status (EN_ELABORATION or FERME) and a configurable projection horizon. The Administrator can notify analysts when a framework is ready.')

doc.add_heading('8.5 Revenue Category Management', level=2)
nrm('A hierarchical view of revenue categories. Users can create rubriques with code, label, type, parent category, and assigned agency. The form includes dropdown selectors for each field.')

doc.add_heading('8.6 Factor Management and Value Entry', level=2)
nrm('Factor management allows defining external factors (e.g., rainfall, GDP growth) with code, label, and unit. The value entry page presents a table where each row is a factor and columns represent years, with inline editing.')

doc.add_heading('8.7 AI Projection Generation', level=2)
nrm('The core page allows the Analyste R\u00e9gie to view rubriques assigned to their agency, trigger AI projection generation, view results with reliability scores and observations, and manually adjust projected values. Each projection displays a reliability percentage and contextual observations like "High reliability" or "Expected increase (+X%)".')

doc.add_heading('8.8 Consolidation Page', level=2)
nrm('Accessible to the Agent Central, it presents a unified view of all projections across agencies with summary tables, aggregated values, and status indicators.')

doc.add_heading('8.9 User Management', level=2)
nrm('The Administrator creates users with email, password, name, role (ADMINISTRATEUR, ANALYSTE_REGIE, AGENT_CENTRAL), and optional agency assignment.')

# ════════════════════════════════════════════════════════════════
# 9. CONCLUSION
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('9. CONCLUSION', level=1)
nrm('This capstone project resulted in the design and implementation of a complete budget revenue projection system using artificial intelligence. The project successfully addressed the identified challenges:')
blt('A structured data model captures exercises, frameworks, categories, factors, and hypotheses with clear traceability.')
blt('An AI engine using time series models generates reliable forecasts from historical data and analyst-defined factors.')
blt('A modern web application was built with React/PrimeReact, Quarkus/Java, MySQL/Docker, and Python/FastAPI.')
blt('Role-based access control serves the different actors in the budget process.')
blt('Interactive Chart.js dashboards provide analytical insights into revenue data.')
nrm('This experience strengthened skills in full-stack development, database design, and AI/ML integration. Future plans include more advanced predictive models, expanded datasets, automated report generation, and real-time collaboration features.')

# ════════════════════════════════════════════════════════════════
# 10. APPENDIX
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('10. APPENDIX', level=1)

doc.add_heading('A. AdminResource.java (Complete)', level=2)
try:
    code(open(r'c:\Users\hp\OneDrive\Stage DSIB\capfront\budget_projection\src\main\java\ci\budget\resources\AdminResource.java', encoding='utf-8').read())
except: nrm('[File not found - insert manually]', italic=True)

pb(); doc.add_heading('B. AI Prediction Service - main.py (Complete)', level=2)
try:
    code(open(r'c:\Users\hp\OneDrive\Stage DSIB\capfront\projection-budget-ai\main.py', encoding='utf-8').read())
except: nrm('[File not found - insert manually]', italic=True)

pb(); doc.add_heading('C. Application Routing - AppRoot.tsx (Complete)', level=2)
try:
    code(open(r'c:\Users\hp\OneDrive\Stage DSIB\capfront\primereact\src\AppRoot.tsx', encoding='utf-8').read())
except: nrm('[File not found - insert manually]', italic=True)

# ════════════════════════════════════════════════════════════════
# 11. REFERENCES
# ════════════════════════════════════════════════════════════════
pb(); doc.add_heading('11. REFERENCES', level=1)
refs = [
    'Meta Platforms, Inc. (2024). React - A JavaScript library for building user interfaces. https://reactjs.org',
    'PrimeTek. (2024). PrimeReact - Rich UI Component Suite for React. https://primereact.org',
    'Red Hat. (2024). Quarkus - Supersonic Subatomic Java. https://quarkus.io',
    'Oracle Corporation. (2024). Java Platform, Standard Edition Documentation.',
    'Oracle Corporation. (2024). MySQL 8.0 Reference Manual. https://dev.mysql.com/doc',
    'Docker Inc. (2024). Docker Documentation. https://docs.docker.com',
    'Python Software Foundation. (2024). Python Documentation. https://www.python.org',
    'Seabold, S., & Perktold, J. (2010). Statsmodels: Econometric and statistical modeling with Python. https://www.statsmodels.org',
    'Taylor, S.J., & Letham, B. (2018). Forecasting at Scale. The American Statistician. https://facebook.github.io/prophet',
    'Tiangolo, S. (2024). FastAPI. https://fastapi.tiangolo.com',
    'Chart.js Contributors. (2024). Chart.js. https://www.chartjs.org',
    'Tardieu, H., Rochfeld, A., & Colletti, R. (1983). La methode MERISE: principes et outils.',
    'Object Management Group. (2017). Unified Modeling Language (UML), Version 2.5.',
    'Ministere de l\'Economie et des Finances de Cote d\'Ivoire. Documents de programmation budgetaire.',
]
for i, ref in enumerate(refs, 1):
    p = doc.add_paragraph()
    r = p.add_run(f'[{i}] {ref}')
    r.font.name = 'Times New Roman'; r.font.size = Pt(11)
    p.paragraph_format.space_after = Pt(6)

# ── SAVE ──
out = r'C:\Users\hp\Documents\Stage\Rapport\Capstone_Report_v2.docx'
os.makedirs(os.path.dirname(out), exist_ok=True)
doc.save(out)
print(f"\nCapstone report saved to: {out}")
print(f"Total paragraphs: {len(doc.paragraphs)}")

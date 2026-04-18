describe('Happy Path', () => {
  it('should go through the flow of registration, presentation creation and element addition', () => {
    const email = `test-${Math.random()}@test.com`;
    const password = 'password123';
    const name = 'Test User';
    const presentationName = 'My Awesome PPT';

    // 1. Register
    cy.visit('http://localhost:3000/register');
    cy.get('#email').type(email);
    cy.get('#name').type(name);
    cy.get('#password').type(password);
    cy.get('#confirmPassword').type(password);
    cy.get('button[type="submit"]').click();

    // 2. Dashboard - Create Presentation
    cy.url().should('include', '/dashboard');
    cy.get('button').contains('New Presentation').click();
    cy.get('#name').type(presentationName);
    cy.get('button').contains('Create').click();

    // 3. Edit Presentation - Update Title
    cy.get('h3').contains(presentationName).click();
    cy.url().should('include', '/presentation/');
    
    // Open edit modal
    cy.get('button').find('svg').parent().eq(1).click(); // Edit icon
    cy.get('#editName').clear().type(presentationName + ' Updated');
    cy.get('button').contains('Save Changes').click();
    cy.get('h1').should('contain', presentationName + ' Updated');

    // 4. Add Slide
    cy.get('button').contains('Add Slide').click();
    cy.get('div').contains('2').should('be.visible'); // Slide number

    // 5. Add Text Element
    cy.get('button').contains('Text').click();
    cy.get('textarea').type('Hello Presto!');
    cy.get('button').contains('Add').click();
    cy.get('div').contains('Hello Presto!').should('be.visible');

    // 6. Logout
    cy.get('button').contains('Logout').click();
    cy.url().should('eq', 'http://localhost:3000/');

    // 7. Login
    cy.visit('http://localhost:3000/login');
    cy.get('#email').type(email);
    cy.get('#password').type(password);
    cy.get('button[type="submit"]').click();
    cy.url().should('include', '/dashboard');
    cy.get('h3').should('contain', presentationName + ' Updated');
  });
});

describe('Error Handling', () => {
  it('should show an error modal when registration fails with an existing email', () => {
    const email = 'existing@test.com';
    const password = 'password123';
    const name = 'Test User';

    // First registration
    cy.visit('http://localhost:3000/register');
    cy.get('#email').type(email);
    cy.get('#name').type(name);
    cy.get('#password').type(password);
    cy.get('#confirmPassword').type(password);
    cy.get('button[type="submit"]').click();
    
    cy.get('button').contains('Logout').click();

    // Try to register again with same email
    cy.visit('http://localhost:3000/register');
    cy.get('#email').type(email);
    cy.get('#name').type(name);
    cy.get('#password').type(password);
    cy.get('#confirmPassword').type(password);
    cy.get('button[type="submit"]').click();

    // Error modal should appear
    cy.get('h2').contains('Error').should('be.visible');
    cy.get('p').should('not.be.empty');
    cy.get('button').find('svg').parent().click(); // Close icon
    cy.get('h2').should('not.exist');
  });
});

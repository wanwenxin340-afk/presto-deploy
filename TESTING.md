# Testing Report

## Test Path 1: The Happy Path (happy_path.cy.ts)
This test covers the primary user flow of the application:
1. **Registration**: Creating a new user account.
2. **Dashboard**: Verifying successful login and the ability to create a new presentation via modal.
3. **Presentation Editing**: Navigating to the edit page, updating the title, and adding a new slide.
4. **Element Interaction**: Adding a text element to a slide and verifying its visibility.
5. **Persistence**: Logging out and logging back in to ensure the updated data is still present.

## Test Path 2: Error Handling (error_handling.cy.ts)
This test focuses on robustness and the custom error notification system:
1. **Validation**: Attempting to register with an email that is already in use.
2. **UI Feedback**: Verifying that the custom `ErrorModal` appears instead of a browser alert.
3. **Modal Interaction**: Ensuring the modal can be closed via the close button, clearing the error state.
4. **Reasoning**: It's crucial for users to receive clear, non-intrusive feedback when things go wrong, and this test ensures our custom error handling component works as expected.

## How to Run Tests
1. Ensure the backend is running on port 5005.
2. In the `frontend` directory, run `npm start` to start the development server on port 3000.
3. To run tests in interactive mode:
   ```bash
   npx cypress open
   ```
4. To run tests in headless mode:
   ```bash
   npx cypress run
   ```

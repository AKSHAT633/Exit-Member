const PDFDocument = require('pdfkit');

/**
 * Generates a Relieving & Experience Letter as a PDF Buffer
 * @param {Object} employee - Employee object
 * @param {Object} resignation - Resignation object
 * @returns {Promise<Buffer>} - Returns a Promise that resolves to a PDF Buffer
 */
const generateRelievingLetter = (employee, resignation) => {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50, size: 'A4' });
      const buffers = [];

      doc.on('data', buffers.push.bind(buffers));
      doc.on('end', () => {
        const pdfData = Buffer.concat(buffers);
        resolve(pdfData);
      });
      doc.on('error', reject);

      // --- HEADER ---
      doc.fontSize(20).font('Helvetica-Bold').text('PAKKA LIMITED', { align: 'center' });
      doc.fontSize(10).font('Helvetica').text('Yash Nagar, Ayodhya, Uttar Pradesh, India - 224135', { align: 'center' });
      doc.text('CIN: L24231UP1981PLC005282 | Email: hr@pakka.com | Phone: +91 1234567890', { align: 'center' });
      
      doc.moveDown(2);
      doc.lineWidth(1).moveTo(50, doc.y).lineTo(545, doc.y).stroke();
      doc.moveDown(2);

      // --- DATE & REF ---
      doc.fontSize(11).font('Helvetica').text(`Date: ${new Date().toLocaleDateString('en-GB')}`, { align: 'right' });
      doc.text(`Ref: HR/REL/${new Date().getFullYear()}/${employee.emp_code}`, { align: 'left' });
      
      doc.moveDown(3);

      // --- TITLE ---
      doc.fontSize(14).font('Helvetica-Bold').text('RELIEVING & EXPERIENCE LETTER', { align: 'center', underline: true });
      doc.moveDown(2);

      // --- BODY ---
      doc.fontSize(11).font('Helvetica-Bold').text(`To,`);
      doc.text(`Mr./Ms. ${employee.name}`);
      doc.font('Helvetica').text(`Emp Code: ${employee.emp_code}`);
      if (resignation.communicationAddress) {
        doc.text(`Address: ${resignation.communicationAddress}`);
      }
      doc.moveDown(2);

      const joinDate = employee.joining_date ? new Date(employee.joining_date).toLocaleDateString('en-GB') : 'N/A';
      const lastWorkingDay = resignation.lastWorkingDay ? new Date(resignation.lastWorkingDay).toLocaleDateString('en-GB') : 'N/A';

      doc.text('Dear ', { continued: true }).font('Helvetica-Bold').text(`${employee.name},`);
      doc.moveDown(1);
      
      const p1 = `This has reference to your resignation letter dated ${new Date(resignation.resignationDate).toLocaleDateString('en-GB')}. ` +
                 `We wish to inform you that your resignation has been accepted and you are relieved from the services of the company ` +
                 `at the close of working hours on ${lastWorkingDay}.`;
      
      doc.font('Helvetica').text(p1, { align: 'justify', lineGap: 4 });
      doc.moveDown(1);

      const p2 = `We also certify that you have been working in our organization from ${joinDate} to ${lastWorkingDay}. ` +
                 `During this tenure, your last designation was ${employee.designation || 'Employee'} in the ${employee.department_id || 'organization'}.`;
      
      doc.text(p2, { align: 'justify', lineGap: 4 });
      doc.moveDown(1);

      const p3 = `We confirm that your full and final settlement has been processed and cleared from all departments. ` +
                 `Your conduct during the period of employment was satisfactory.`;
      
      doc.text(p3, { align: 'justify', lineGap: 4 });
      doc.moveDown(2);

      doc.text('We thank you for your contribution to the company and wish you all the best in your future endeavors.', { align: 'justify', lineGap: 4 });
      doc.moveDown(4);

      // --- SIGNATURE ---
      doc.text('For ', { continued: true }).font('Helvetica-Bold').text('PAKKA LIMITED');
      doc.moveDown(3);
      doc.text('_______________________');
      doc.text('Authorized Signatory');
      doc.text('Human Resources Department');

      doc.end();
    } catch (err) {
      reject(err);
    }
  });
};

module.exports = {
  generateRelievingLetter
};

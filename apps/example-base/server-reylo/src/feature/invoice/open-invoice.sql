select total
from invoices
where id = :invoiceId and status = 'open'

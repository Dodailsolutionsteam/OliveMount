import { NextRequest, NextResponse } from 'next/server';
import { requirePermission } from '@/lib/auth/server';
import { appendAudit, updateDb } from '@/lib/db/store';
import { getLeadsForUser } from '@/lib/services/crm-service';

function escXml(v: string): string {
  return String(v || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

export async function GET(req: NextRequest) {
  const auth = await requirePermission('crm.leads.export');
  if (!auth.ok) return auth.response;

  const format = req.nextUrl.searchParams.get('format') || 'csv';
  const leads = getLeadsForUser(auth.user);
  const headers = ['LeadCode', 'ParentName', 'Phone', 'Email', 'StudentName', 'Grade', 'Stage', 'Source', 'Location', 'Priority', 'Score', 'NextFollowup'];

  if (format === 'xls' || format === 'excel') {
    const xmlRows = leads
      .map(
        (l) =>
          `<Row>${[
            l.leadCode,
            l.parentName,
            l.phone,
            l.email,
            l.studentName,
            l.interestedGrade,
            l.stageSlug,
            l.sourceCode,
            l.residentialLocation || '',
            l.priority,
            String(l.score),
            l.nextFollowupAt || '',
          ]
            .map((cell) => `<Cell><Data ss:Type="String">${escXml(cell)}</Data></Cell>`)
            .join('')}</Row>`
      )
      .join('');

    const headerRow = `<Row>${headers
      .map((h) => `<Cell ss:StyleID="hdr"><Data ss:Type="String">${escXml(h)}</Data></Cell>`)
      .join('')}</Row>`;

    const xls = `<?xml version="1.0"?>
<?mso-application progid="Excel.Sheet"?>
<Workbook xmlns="urn:schemas-microsoft-com:office:spreadsheet" xmlns:ss="urn:schemas-microsoft-com:office:spreadsheet">
  <Styles>
    <Style ss:ID="hdr"><Font ss:Bold="1" ss:Color="#FFFFFF"/><Interior ss:Color="#0D326D" ss:Pattern="Solid"/></Style>
  </Styles>
  <Worksheet ss:Name="AdmissionsLeads">
    <Table>${headerRow}${xmlRows}</Table>
  </Worksheet>
</Workbook>`;

    updateDb((db) => {
      appendAudit(db, auth.user.id, auth.user.fullName, 'CRM_EXPORT_EXCEL', 'lead', 'bulk', `Exported ${leads.length} leads to Excel`);
    });

    return new NextResponse(xls, {
      status: 200,
      headers: {
        'Content-Type': 'application/vnd.ms-excel; charset=utf-8',
        'Content-Disposition': 'attachment; filename="olivemount-admissions-leads.xls"',
      },
    });
  }

  const rows = leads.map((l) => [
    l.leadCode,
    `"${l.parentName.replace(/"/g, '""')}"`,
    l.phone,
    l.email,
    `"${l.studentName.replace(/"/g, '""')}"`,
    l.interestedGrade,
    l.stageSlug,
    l.sourceCode,
    `"${(l.residentialLocation || '').replace(/"/g, '""')}"`,
    l.priority,
    String(l.score),
    l.nextFollowupAt || '',
  ]);
  const csv = [headers.join(','), ...rows.map((r) => r.join(','))].join('\n');

  updateDb((db) => {
    appendAudit(db, auth.user.id, auth.user.fullName, 'CRM_EXPORT', 'lead', 'bulk', `Exported ${leads.length} leads to CSV`);
  });

  return new NextResponse(csv, {
    status: 200,
    headers: {
      'Content-Type': 'text/csv; charset=utf-8',
      'Content-Disposition': 'attachment; filename="olivemount-admissions-leads.csv"',
    },
  });
}

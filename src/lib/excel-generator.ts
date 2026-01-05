import * as XLSX from 'xlsx';
import { ParsedNfe } from './nfe-parser';

export const generateExcel = (data: ParsedNfe[], detailed: boolean = true) => {
    const validData = data.filter(d => d.status === 'success');

    if (validData.length === 0) return;

    let rows: any[] = [];

    if (detailed) {
        // Mode 1: Detailed (One row per item)
        validData.forEach(note => {
            // If note has no items, still output one row with note info
            const itemsToProcess = note.items && note.items.length > 0 ? note.items : [null];

            itemsToProcess.forEach(item => {
                const row: any = {
                    "Número": note.numero,
                    "Série": note.serie,
                    "Emissão": note.dataEmissao,
                    "Chave de Acesso": note.chave,
                    "Emitente": note.emitente.nome,
                    "CNPJ Emitente": note.emitente.cnpj,
                    "Destinatário": note.destinatario.nome,
                    "CNPJ Destinatário": note.destinatario.cnpj,
                };

                if (item) {
                    row["Produto"] = item.xProd;
                    row["NCM"] = item.NCM;
                    row["Qtd"] = item.qCom;
                    row["Unid"] = item.uCom;
                    row["Valor Unit"] = item.vUnCom;
                    row["Valor Total Item"] = item.vProd;
                } else {
                    row["Produto"] = "-";
                    row["NCM"] = "";
                    row["Qtd"] = "";
                    row["Unid"] = "";
                    row["Valor Unit"] = "";
                    row["Valor Total Item"] = "";
                }

                // Add Note Total at the end as requested
                row["Valor Total Nota"] = note.valorTotal;

                rows.push(row);
            });
        });
    } else {
        // Mode 2: Simple (One row per note)
        rows = validData.map(item => ({
            "Número": item.numero,
            "Série": item.serie,
            "Emissão": item.dataEmissao,
            "Chave de Acesso": item.chave,
            "Emitente": item.emitente.nome,
            "CNPJ Emitente": item.emitente.cnpj,
            "Destinatário": item.destinatario.nome,
            "CNPJ Destinatário": item.destinatario.cnpj,
            "Valor Total": item.valorTotal
        }));
    }

    const worksheet = XLSX.utils.json_to_sheet(rows);

    // Formatting widths based on mode
    const wscols = detailed ? [
        { wch: 10 }, // Numero
        { wch: 6 },  // Serie
        { wch: 12 }, // Emissao
        { wch: 44 }, // Chave
        { wch: 30 }, // Emitente
        { wch: 18 }, // CNPJ Emit
        { wch: 30 }, // Dest
        { wch: 18 }, // CNPJ Dest
        { wch: 40 }, // Produto
        { wch: 10 }, // NCM
        { wch: 8 },  // Qtd
        { wch: 6 },  // Unid
        { wch: 10 }, // Vlr Unit
        { wch: 12 }, // Vlr Tot Item
        { wch: 15 }  // Valor Note (Moved to end)
    ] : [
        { wch: 10 },
        { wch: 6 },
        { wch: 12 },
        { wch: 44 },
        { wch: 40 },
        { wch: 18 },
        { wch: 40 },
        { wch: 18 },
        { wch: 15 }
    ];

    worksheet['!cols'] = wscols;

    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, "Notas Fiscais");

    XLSX.writeFile(workbook, `nfe-export-${detailed ? 'detalhado' : 'simples'}-${new Date().toISOString().slice(0, 10)}.xlsx`);
};

import { XMLParser } from 'fast-xml-parser';

export interface NfeItem {
  xProd: string;
  NCM: string;
  qCom: number;
  uCom: string;
  vUnCom: number;
  vProd: number;
}

export interface ParsedNfe {
  id: string; // unique ID for the list
  fileName: string;
  chave: string;
  numero: string;
  serie: string;
  dataEmissao: string; // ISO or formatted
  emitente: {
    nome: string;
    cnpj: string;
  };
  destinatario: {
    nome: string;
    cnpj: string; // or CPF
  };
  valorTotal: number;
  status: 'success' | 'error';
  errorMessage?: string;
  items: NfeItem[];
}

const parser = new XMLParser({
  ignoreAttributes: false,
  attributeNamePrefix: "@_",
  textNodeName: "#text",
  numberParseOptions: {
    leadingZeros: false,
    hex: true,
    eNotation: true
  }
});

export const parseNfe = async (file: File): Promise<ParsedNfe> => {
  return new Promise((resolve) => {
    const reader = new FileReader();

    reader.onload = (event) => {
      try {
        const xmlContent = event.target?.result as string;
        if (!xmlContent) {
          throw new Error("Arquivo vazio");
        }

        const jsonObj = parser.parse(xmlContent);

        // Check if it's NFe
        // Structure: nfeProc > NFe > infNFe
        const nfeProc = jsonObj.nfeProc;
        const NFe = nfeProc?.NFe || jsonObj.NFe; // Sometimes it's just NFe

        if (!NFe) {
          throw new Error("XML não reconhecido como NFe ou CTe válido.");
        }

        const inf = NFe.infNFe || NFe.infCte; // CTe uses infCte
        if (!inf) {
          throw new Error("Estrutura infNFe/infCte não encontrada.");
        }

        // Extract Fields
        // Identificacao
        const ide = inf.ide;
        const nNF = ide?.nNF || ide?.nCT || '';
        const serie = ide?.serie || '';
        let dhEmi = ide?.dhEmi || ide?.dEmi || ''; // ISO string usually

        // Format date to locale if needed, but keeping raw for now or simplified
        // dhEmi is usually: 2023-10-25T14:00:00-03:00
        if (dhEmi && typeof dhEmi === 'string') {
          try {
            const date = new Date(dhEmi);
            dhEmi = date.toLocaleDateString('pt-BR');
          } catch (e) { }
        }

        // Emitente
        const emit = inf.emit;
        const emitNome = emit?.xNome || '';
        const emitCNPJ = emit?.CNPJ || intToCnpj(emit?.CPF) || ''; // CTe sometimes CPF? Usually CNPJ.

        // Destinatario
        const dest = inf.dest || inf.rem; // CTe uses rem (remetente) or dest? CTe has rem, dest, expedidor, recebedor. User said "Nome do Destinatário". In CTe 'dest' should be the receiver? Or 'toma'?
        // Let's stick to 'dest' tag if present.
        const destNome = dest?.xNome || '';
        const destCNPJ = dest?.CNPJ || dest?.CPF || '';

        // Valor
        // NFe: total > ICMSTot > vNF
        // CTe: vPrest > vTPrest
        let vNF = 0;
        if (inf.total?.ICMSTot?.vNF) {
          vNF = parseFloat(inf.total.ICMSTot.vNF);
        } else if (inf.vPrest?.vTPrest) {
          vNF = parseFloat(inf.vPrest.vTPrest);
        }

        // Chave
        // Attribute Id in infNFe is "NFe[key]"
        let chave = inf["@_Id"] || '';
        if (chave.startsWith('NFe')) chave = chave.substring(3);
        if (chave.startsWith('CTe')) chave = chave.substring(3);

        // ITEMS PARSING
        const parsedItems: NfeItem[] = [];
        if (inf.det) {
          const dets = Array.isArray(inf.det) ? inf.det : [inf.det];
          dets.forEach((d: any) => {
            const prod = d.prod;
            if (prod) {
              parsedItems.push({
                xProd: prod.xProd || '',
                NCM: prod.NCM || '',
                qCom: parseFloat(prod.qCom) || 0,
                uCom: prod.uCom || '',
                vUnCom: parseFloat(prod.vUnCom) || 0,
                vProd: parseFloat(prod.vProd) || 0
              });
            }
          });
        }

        resolve({
          id: crypto.randomUUID(),
          fileName: file.name,
          chave,
          numero: nNF.toString(),
          serie: serie.toString(),
          dataEmissao: dhEmi,
          emitente: {
            nome: emitNome,
            cnpj: formatCnpjCpf(emitCNPJ)
          },
          destinatario: {
            nome: destNome,
            cnpj: formatCnpjCpf(destCNPJ)
          },
          valorTotal: vNF,
          status: 'success',
          items: parsedItems
        });

      } catch (error: any) {
        resolve({
          id: crypto.randomUUID(),
          fileName: file.name,
          chave: '',
          numero: '',
          serie: '',
          dataEmissao: '',
          emitente: { nome: '', cnpj: '' },
          destinatario: { nome: '', cnpj: '' },
          valorTotal: 0,
          status: 'error',
          errorMessage: error.message || "Erro ao ler XML",
          items: []
        });
      }
    };

    reader.onerror = () => {
      resolve({
        id: crypto.randomUUID(),
        fileName: file.name,
        chave: '',
        numero: '',
        serie: '',
        dataEmissao: '',
        emitente: { nome: '', cnpj: '' },
        destinatario: { nome: '', cnpj: '' },
        valorTotal: 0,
        status: 'error',
        errorMessage: "Erro de Leitura do Arquivo",
        items: []
      });
    };

    reader.readAsText(file);
  });
};

// Utils
function intToCnpj(val: any) {
  if (!val) return '';
  return val.toString();
}

function formatCnpjCpf(value: any) {
  if (!value) return '';
  const stringValue = value.toString();
  const clean = stringValue.replace(/\D/g, '');
  if (clean.length === 11) {
    return clean.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, "$1.$2.$3-$4");
  }
  if (clean.length === 14) {
    return clean.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, "$1.$2.$3/$4-$5");
  }
  return stringValue;
}

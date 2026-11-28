import { ArrowDownLeft, ArrowUpRight, Pencil, Trash2 } from "lucide-react";
import { Link } from "react-router-dom";
import { formatMoney } from "./StatCard";

export default function TransactionTable({transactions,onDelete,compact=false}) {
  if (!transactions.length) return <div className="empty-state"><div className="empty-icon">₹</div><strong>No transactions yet</strong><p>Add income or expenses to see your activity here.</p></div>;
  return <div className="table-wrap"><table><thead><tr><th>TRANSACTION</th><th>CATEGORY</th><th>DATE</th><th>AMOUNT</th>{!compact && <th className="align-right">ACTIONS</th>}</tr></thead><tbody>
    {transactions.map(t => <tr key={t.id}><td><div className="transaction-name"><span className={`transaction-icon ${t.type}`}>{t.type==="income"?<ArrowDownLeft size={17}/>:<ArrowUpRight size={17}/>}</span><div><strong>{t.title}</strong><small>{t.description || (t.type==="income"?"Income":"Expense")}</small></div></div></td><td><span className="category-pill">{t.category}</span></td><td className="date-cell">{new Date(t.date+"T00:00:00").toLocaleDateString("en-IN",{day:"2-digit",month:"short",year:"numeric"})}</td><td className={`amount ${t.type}`}>{t.type==="income"?"+":"−"}{formatMoney(t.amount)}</td>{!compact && <td><div className="row-actions"><Link className="icon-button" to={`/edit/${t.id}`} title="Edit"><Pencil size={16}/></Link><button className="icon-button danger" title="Delete" onClick={() => onDelete(t.id)}><Trash2 size={16}/></button></div></td>}</tr>)}
  </tbody></table></div>;
}
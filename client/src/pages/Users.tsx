import { useAuth } from "@/hooks/use-auth";
import { 
  Table, 
  TableBody, 
  TableCell, 
  TableHead, 
  TableHeader, 
  TableRow 
} from "@/components/ui/table";
import { UserCog, ShieldCheck } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function UsersPage() {
  const { user, isLoading } = useAuth();

  return (
    <div className="space-y-6" dir="rtl">
      <div className="text-right">
        <h1 className="text-3xl font-display font-bold text-foreground">المستخدمين</h1>
        <p className="text-muted-foreground mt-1">إدارة صلاحيات المستخدمين والوصول للنظام.</p>
      </div>

      <div className="bg-card rounded-2xl border border-border/50 shadow-sm overflow-hidden">
        {isLoading ? (
          <div className="p-4 space-y-4">
            <Skeleton className="h-12 w-full" />
          </div>
        ) : (
          <Table>
            <TableHeader className="bg-muted/50">
              <TableRow>
                <TableHead className="text-right">المستخدم</TableHead>
                <TableHead className="text-right">البريد الإلكتروني</TableHead>
                <TableHead className="text-right">الدور</TableHead>
                <TableHead className="text-right">الحالة</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              <TableRow>
                <TableCell className="text-right">
                  <div className="flex items-center gap-3 flex-row-reverse">
                    <div className="w-10 h-10 rounded-full bg-blue-100 flex items-center justify-center text-blue-600">
                      <UserCog className="w-5 h-5" />
                    </div>
                    <span className="font-semibold">{user?.firstName} {user?.lastName}</span>
                  </div>
                </TableCell>
                <TableCell className="text-right text-muted-foreground">{user?.email}</TableCell>
                <TableCell className="text-right">
                  <div className="flex items-center gap-2 justify-end text-blue-600 font-medium">
                    <span>مدير النظام</span>
                    <ShieldCheck className="w-4 h-4" />
                  </div>
                </TableCell>
                <TableCell className="text-right">
                  <span className="bg-green-100 text-green-700 px-2 py-1 rounded-full text-xs font-bold">نشط</span>
                </TableCell>
              </TableRow>
            </TableBody>
          </Table>
        )}
      </div>
    </div>
  );
}

import {getTranslations} from "next-intl/server";
import {prisma} from "@/lib/prisma";
import {MarkMessageReadButton} from "@/components/admin/mark-message-read-button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";

export default async function AdminMessagesPage({
  params,
}: {
  params: Promise<{locale: string}>;
}) {
  const {locale} = await params;
  const t = await getTranslations();
  const messages = await prisma.message.findMany({
    orderBy: {createdAt: "desc"},
  });

  return (
    <div className="space-y-4">
      <h1 className="text-3xl font-semibold text-zinc-900">{t("admin.messages")}</h1>
      <div className="rounded-xl border border-violet-100 bg-white">
        <Table>
          <TableHeader>
            <TableRow>
              <TableHead>Name</TableHead>
              <TableHead>Email</TableHead>
              <TableHead>Message</TableHead>
              <TableHead>Date</TableHead>
              <TableHead>Action</TableHead>
            </TableRow>
          </TableHeader>
          <TableBody>
            {messages.map((message) => (
              <TableRow key={message.id}>
                <TableCell>{message.name}</TableCell>
                <TableCell>{message.email}</TableCell>
                <TableCell className="max-w-md whitespace-normal">{message.message}</TableCell>
                <TableCell>{new Intl.DateTimeFormat(locale).format(message.createdAt)}</TableCell>
                <TableCell>
                  <MarkMessageReadButton id={message.id} isRead={message.isRead} />
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}


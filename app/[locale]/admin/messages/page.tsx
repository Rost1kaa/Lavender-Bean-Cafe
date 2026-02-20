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

type MessageItem = Awaited<ReturnType<typeof prisma.message.findMany>>[number];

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

  const copy =
    locale === "en"
      ? {
          title: "Messages",
          subtitle: "Customer feedback and contact requests.",
          emptyTitle: "No messages yet",
          emptyDescription: "Incoming customer messages will appear here.",
          name: "Name",
          email: "Email",
          message: "Message",
          date: "Date",
          action: "Action",
        }
      : {
          title: "შეტყობინებები",
          subtitle: "მომხმარებლის უკუკავშირი და საკონტაქტო შეტყობინებები.",
          emptyTitle: "შეტყობინებები ჯერ არ არის",
          emptyDescription: "შემოსული შეტყობინებები აქ გამოჩნდება.",
          name: "სახელი",
          email: "ელფოსტა",
          message: "შეტყობინება",
          date: "თარიღი",
          action: "ქმედება",
        };

  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="text-3xl font-semibold text-zinc-900">{copy.title || t("admin.messages")}</h1>
        <p className="text-sm text-zinc-600">{copy.subtitle}</p>
      </div>

      {messages.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-violet-200 bg-violet-50/40 px-5 py-12 text-center">
          <h2 className="text-lg font-semibold text-zinc-900">{copy.emptyTitle}</h2>
          <p className="mt-2 text-sm text-zinc-600">{copy.emptyDescription}</p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-violet-100 bg-white shadow-sm">
          <Table>
            <TableHeader className="sticky top-0 z-10 bg-white/95 backdrop-blur">
              <TableRow className="hover:bg-transparent">
                <TableHead>{copy.name}</TableHead>
                <TableHead>{copy.email}</TableHead>
                <TableHead>{copy.message}</TableHead>
                <TableHead>{copy.date}</TableHead>
                <TableHead>{copy.action}</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {messages.map((message: MessageItem) => (
                <TableRow key={message.id} className="even:bg-violet-50/30">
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
      )}
    </div>
  );
}

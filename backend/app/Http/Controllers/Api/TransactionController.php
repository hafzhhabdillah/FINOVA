<?php

namespace App\\Http\\Controllers\\Api;

use App\\Http\\Controllers\\Controller;
use App\\Models\\Account;
use App\\Models\\Transaction;
use Illuminate\\Http\\Request;
use Illuminate\\Support\\Facades\\DB;
use Illuminate\\Validation\\Rule;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        $transactions = $request->user()
            ->transactions()
            ->with('account:id,name,type,currency')
            ->latest('transaction_date')
            ->latest('id')
            ->paginate(15);

        return response()->json($transactions);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'account_id' => ['required', 'integer', 'exists:accounts,id'],
            'type' => ['required', Rule::in(['income', 'expense'])],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'transaction_date' => ['required', 'date'],
        ]);

        $transaction = DB::transaction(function () use ($request, $validated) {
            $account = Account::query()
                ->where('user_id', $request->user()->id)
                ->whereKey($validated['account_id'])
                ->lockForUpdate()
                ->firstOrFail();

            abort_unless($account->is_active, 422, 'Akun sedang tidak aktif.');

            $transaction = $request->user()->transactions()->create($validated);

            $this->applyBalanceChange($account, $validated['type'], $validated['amount']);

            return $transaction;
        });

        return response()->json([
            'message' => 'Transaksi berhasil ditambahkan.',
            'data' => $transaction->load('account:id,name,type,currency'),
        ], 201);
    }

    public function show(Request $request, Transaction $transaction)
    {
        $this->ensureOwner($request, $transaction);

        return response()->json([
            'data' => $transaction->load('account:id,name,type,currency'),
        ]);
    }

    public function update(Request $request, Transaction $transaction)
    {
        $this->ensureOwner($request, $transaction);

        $validated = $request->validate([
            'account_id' => ['sometimes', 'required', 'integer', 'exists:accounts,id'],
            'type' => ['sometimes', 'required', Rule::in(['income', 'expense'])],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'transaction_date' => ['sometimes', 'required', 'date'],
        ]);

        $transaction = DB::transaction(function () use ($request, $transaction, $validated) {
            $transaction = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            $oldAccount = Account::query()
                ->where('user_id', $request->user()->id)
                ->whereKey($transaction->account_id)
                ->lockForUpdate()
                ->firstOrFail();

            $newAccountId = $validated['account_id'] ?? $transaction->account_id;
            $newAccount = $newAccountId === $oldAccount->id
                ? $oldAccount
                : Account::query()
                    ->where('user_id', $request->user()->id)
                    ->whereKey($newAccountId)
                    ->lockForUpdate()
                    ->firstOrFail();

            abort_unless($newAccount->is_active, 422, 'Akun sedang tidak aktif.');

            $this->applyBalanceChange($oldAccount, $transaction->type, $transaction->amount, true);

            $transaction->fill($validated);
            $transaction->save();

            $this->applyBalanceChange($newAccount, $transaction->type, $transaction->amount);

            return $transaction;
        });

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => $transaction->fresh('account:id,name,type,currency'),
        ]);
    }

    public function destroy(Request $request, Transaction $transaction)
    {
        $this->ensureOwner($request, $transaction);

        DB::transaction(function () use ($request, $transaction) {
            $transaction = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            $account = Account::query()
                ->where('user_id', $request->user()->id)
                ->whereKey($transaction->account_id)
                ->lockForUpdate()
                ->firstOrFail();

            $this->applyBalanceChange($account, $transaction->type, $transaction->amount, true);
            $transaction->delete();
        });

        return response()->json([
            'message' => 'Transaksi berhasil dihapus.',
        ]);
    }

    private function applyBalanceChange(Account $account, string $type, string|int|float $amount, bool $reverse = false): void
    {
        $increase = ($type === 'income' && !$reverse) || ($type === 'expense' && $reverse);

        if ($increase) {
            $account->increment('balance', $amount);
        } else {
            $account->decrement('balance', $amount);
        }
    }

    private function ensureOwner(Request $request, Transaction $transaction): void
    {
        abort_unless(
            $transaction->user_id === $request->user()->id,
            404,
            'Transaksi tidak ditemukan.'
        );
    }
}

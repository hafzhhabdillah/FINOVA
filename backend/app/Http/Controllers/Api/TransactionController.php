<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use App\Models\Transaction;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;
use Illuminate\Validation\Rule;

class TransactionController extends Controller
{
    public function index(Request $request)
    {
        return response()->json(
            $request->user()->transactions()
                ->with('account:id,name,type,currency')
                ->latest('transaction_date')->latest('id')->paginate(15)
        );
    }

    public function store(Request $request)
    {
        $data = $request->validate([
            'account_id' => ['required', 'integer'],
            'type' => ['required', Rule::in(['income', 'expense'])],
            'category' => ['nullable', 'string', 'max:100'],
            'description' => ['nullable', 'string', 'max:255'],
            'amount' => ['required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'transaction_date' => ['required', 'date'],
        ]);

        $transaction = DB::transaction(function () use ($request, $data) {
            $account = Account::query()
                ->where('user_id', $request->user()->id)
                ->whereKey($data['account_id'])
                ->lockForUpdate()->firstOrFail();

            abort_unless($account->is_active, 422, 'Akun sedang tidak aktif.');

            $transaction = $request->user()->transactions()->create($data);
            $this->changeBalance($account, $data['type'], $data['amount']);

            return $transaction;
        });

        return response()->json([
            'message' => 'Transaksi berhasil ditambahkan.',
            'data' => $transaction->load('account:id,name,type,currency'),
        ], 201);
    }

    public function show(Request $request, Transaction $transaction)
    {
        $this->authorizeOwner($request, $transaction);

        return response()->json([
            'data' => $transaction->load('account:id,name,type,currency'),
        ]);
    }

    public function update(Request $request, Transaction $transaction)
    {
        $this->authorizeOwner($request, $transaction);

        $data = $request->validate([
            'account_id' => ['sometimes', 'required', 'integer'],
            'type' => ['sometimes', 'required', Rule::in(['income', 'expense'])],
            'category' => ['sometimes', 'nullable', 'string', 'max:100'],
            'description' => ['sometimes', 'nullable', 'string', 'max:255'],
            'amount' => ['sometimes', 'required', 'numeric', 'gt:0', 'max:9999999999999.99'],
            'transaction_date' => ['sometimes', 'required', 'date'],
        ]);

        $updated = DB::transaction(function () use ($request, $transaction, $data) {
            $current = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            $oldAccount = Account::query()
                ->where('user_id', $request->user()->id)
                ->whereKey($current->account_id)
                ->lockForUpdate()->firstOrFail();

            $targetId = $data['account_id'] ?? $current->account_id;
            $newAccount = $targetId == $oldAccount->id
                ? $oldAccount
                : Account::query()->where('user_id', $request->user()->id)
                    ->whereKey($targetId)->lockForUpdate()->firstOrFail();

            abort_unless($newAccount->is_active, 422, 'Akun sedang tidak aktif.');

            $this->changeBalance($oldAccount, $current->type, $current->amount, true);
            $current->fill($data);
            $current->save();
            $this->changeBalance($newAccount, $current->type, $current->amount);

            return $current;
        });

        return response()->json([
            'message' => 'Transaksi berhasil diperbarui.',
            'data' => $updated->fresh('account:id,name,type,currency'),
        ]);
    }

    public function destroy(Request $request, Transaction $transaction)
    {
        $this->authorizeOwner($request, $transaction);

        DB::transaction(function () use ($request, $transaction) {
            $current = Transaction::query()->whereKey($transaction->id)->lockForUpdate()->firstOrFail();
            $account = Account::query()->where('user_id', $request->user()->id)
                ->whereKey($current->account_id)->lockForUpdate()->firstOrFail();

            $this->changeBalance($account, $current->type, $current->amount, true);
            $current->delete();
        });

        return response()->json(['message' => 'Transaksi berhasil dihapus.']);
    }

    private function changeBalance(Account $account, string $type, string|int|float $amount, bool $reverse = false): void
    {
        $increase = ($type === 'income' && !$reverse) || ($type === 'expense' && $reverse);

        if ($increase) {
            $account->increment('balance', $amount);
        } else {
            $account->decrement('balance', $amount);
        }
    }

    private function authorizeOwner(Request $request, Transaction $transaction): void
    {
        abort_unless(
            $transaction->user_id === $request->user()->id,
            404,
            'Transaksi tidak ditemukan.'
        );
    }
}

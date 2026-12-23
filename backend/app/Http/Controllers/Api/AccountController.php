<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Account;
use Illuminate\Http\Request;
use Illuminate\Validation\Rule;

class AccountController extends Controller
{
    public function index(Request $request)
    {
        $accounts = $request->user()
            ->accounts()
            ->latest()
            ->get();

        return response()->json([
            'data' => $accounts,
        ]);
    }

    public function store(Request $request)
    {
        $validated = $request->validate([
            'name' => ['required', 'string', 'max:100'],
            'type' => ['required', Rule::in(['cash', 'bank', 'e_wallet', 'other'])],
            'currency' => ['sometimes', 'string', 'size:3'],
            'balance' => ['sometimes', 'numeric', 'min:0', 'max:9999999999999.99'],
        ]);

        $account = $request->user()->accounts()->create($validated);

        return response()->json([
            'message' => 'Akun berhasil dibuat.',
            'data' => $account,
        ], 201);
    }

    public function show(Request $request, Account $account)
    {
        $this->ensureAccountOwner($request, $account);

        return response()->json([
            'data' => $account,
        ]);
    }

    public function update(Request $request, Account $account)
    {
        $this->ensureAccountOwner($request, $account);

        $validated = $request->validate([
            'name' => ['sometimes', 'required', 'string', 'max:100'],
            'type' => ['sometimes', 'required', Rule::in(['cash', 'bank', 'e_wallet', 'other'])],
            'currency' => ['sometimes', 'required', 'string', 'size:3'],
            'is_active' => ['sometimes', 'required', 'boolean'],
        ]);

        $account->update($validated);

        return response()->json([
            'message' => 'Akun berhasil diperbarui.',
            'data' => $account->fresh(),
        ]);
    }

    public function destroy(Request $request, Account $account)
    {
        $this->ensureAccountOwner($request, $account);

        $account->delete();

        return response()->json([
            'message' => 'Akun berhasil dihapus.',
        ]);
    }

    private function ensureAccountOwner(Request $request, Account $account): void
    {
        abort_unless(
            $account->user_id === $request->user()->id,
            404,
            'Akun tidak ditemukan.'
        );
    }
}
